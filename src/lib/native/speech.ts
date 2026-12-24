// Voice in and out, on the phone only. No network speech service is ever used.
//
// Input (speech to text):
// - Android: the on-device SpeechRecognizer through `@capgo/capacitor-speech-recognition`
//   (`useOnDeviceRecognition: true`, it-IT, partial results). If the phone has no on-device Italian
//   recognizer, voice input is reported unavailable and the keyboard is used (DECISIONS D41): the
//   default recognizer may send audio to a server.
// - Desktop browser (dev): the Web Speech API only with `processLocally`.
// - Playwright: `?mockstt=<frase>` in the address feeds that phrase as if it had been said.
//
// Output (text to speech): Android TTS through `@capacitor-community/text-to-speech` (installed voices);
// in a browser `speechSynthesis` with a local Italian voice only.
import type { PluginListenerHandle } from '@capacitor/core';
import { isNative } from './platform';

export type SpeechError = 'unavailable' | 'denied' | 'no-speech' | 'failed';
export type MicPermission = 'granted' | 'denied' | 'prompt';

export interface ListenHandlers {
  onPartial: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (e: SpeechError) => void;
  onEnd: () => void;
}

export interface SpeechInput {
  available(): boolean;
  /** On the phone, whether the microphone permission was asked already. */
  permission(): Promise<MicPermission>;
  requestPermission(): Promise<MicPermission>;
  start(h: ListenHandlers): void;
  stop(): void;
}

// ── mock (Playwright) ────────────────────────────────────────────────────────────────────────

function mockPhrase(): string | null {
  if (typeof location === 'undefined') return null;
  const q = new URLSearchParams(location.hash.split('?')[1] ?? location.search);
  return q.get('mockstt');
}

// ── web (dev) ────────────────────────────────────────────────────────────────────────────────

interface RecognitionResult { isFinal: boolean; 0: { transcript: string } }
interface RecognitionEvent { resultIndex: number; results: ArrayLike<RecognitionResult> }
interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  processLocally?: boolean;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type RecognitionCtor = new () => Recognition;

function webRecognition(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  // Only the on-device recognizer is allowed: no audio may leave the computer.
  return Ctor && 'processLocally' in Ctor.prototype ? Ctor : null;
}

let webActive: Recognition | null = null;

function startWeb(h: ListenHandlers) {
  const Ctor = webRecognition();
  if (!Ctor) {
    h.onError('unavailable');
    h.onEnd();
    return;
  }
  const r = new Ctor();
  r.lang = 'it-IT';
  r.interimResults = true;
  r.continuous = false;
  r.processLocally = true;
  r.onresult = (e) => {
    let text = '';
    let final = false;
    for (let i = e.resultIndex; i < e.results.length; i++) {
      text += e.results[i]![0].transcript;
      final ||= e.results[i]!.isFinal;
    }
    if (final) h.onFinal(text.trim());
    else h.onPartial(text);
  };
  r.onerror = (e) => h.onError(e.error === 'not-allowed' ? 'denied' : e.error === 'no-speech' ? 'no-speech' : 'failed');
  r.onend = () => {
    webActive = null;
    h.onEnd();
  };
  webActive = r;
  try {
    r.start();
  } catch {
    h.onError('failed');
    h.onEnd();
  }
}

// ── Android ──────────────────────────────────────────────────────────────────────────────────

type SR = typeof import('@capgo/capacitor-speech-recognition').SpeechRecognition;
let sr: SR | null = null;
let nativeOk = false;
let handles: PluginListenerHandle[] = [];

const plugin = async (): Promise<SR> => (sr ??= (await import('@capgo/capacitor-speech-recognition')).SpeechRecognition);

/** Checks once at start whether the phone can recognise Italian on the device. */
export async function initSpeech(): Promise<boolean> {
  if (!isNative()) return false;
  try {
    const p = await plugin();
    const [a, onDevice] = await Promise.all([p.available(), p.isOnDeviceRecognitionAvailable({ language: 'it-IT' })]);
    nativeOk = a.available && onDevice.available;
  } catch {
    nativeOk = false;
  }
  return nativeOk;
}

const mapPermission = (s: string): MicPermission => (s === 'granted' ? 'granted' : s === 'denied' ? 'denied' : 'prompt');

async function startNative(h: ListenHandlers) {
  const p = await plugin();
  let last = '';
  let finished = false;
  const finish = (error?: SpeechError) => {
    if (finished) return;
    finished = true;
    handles.forEach((x) => void x.remove());
    handles = [];
    if (error) h.onError(error);
    else if (last.trim()) h.onFinal(last.trim());
    else h.onError('no-speech');
    h.onEnd();
  };
  handles = await Promise.all([
    p.addListener('partialResults', (e) => {
      const text = e.accumulatedText ?? e.matches?.[0] ?? '';
      if (!text) return;
      last = text;
      h.onPartial(text);
    }),
    p.addListener('listeningState', (e) => {
      if (e.state === 'stopped' || e.status === 'stopped') finish();
    }),
    p.addListener('error', (e) => {
      const code = e.code.toUpperCase();
      finish(code.includes('PERMISSION') ? 'denied' : code.includes('NO_MATCH') || code.includes('SPEECH_TIMEOUT') ? 'no-speech' : 'failed');
    }),
  ]);
  try {
    await p.start({ language: 'it-IT', partialResults: true, popup: false, useOnDeviceRecognition: true, maxResults: 1 });
  } catch {
    finish('failed');
  }
}

// ── public ───────────────────────────────────────────────────────────────────────────────────

export const speechInput: SpeechInput = {
  available: () => mockPhrase() !== null || (isNative() ? nativeOk : webRecognition() !== null),
  async permission() {
    if (!isNative() || mockPhrase() !== null) return 'granted';
    return mapPermission((await (await plugin()).checkPermissions()).speechRecognition);
  },
  async requestPermission() {
    if (!isNative() || mockPhrase() !== null) return 'granted';
    return mapPermission((await (await plugin()).requestPermissions()).speechRecognition);
  },
  start(h) {
    const mock = mockPhrase();
    if (mock !== null) {
      const words = mock.split(' ');
      setTimeout(() => h.onPartial(words.slice(0, Math.ceil(words.length / 2)).join(' ')), 100);
      setTimeout(() => {
        h.onFinal(mock);
        h.onEnd();
      }, 300);
      return;
    }
    if (isNative()) void startNative(h);
    else startWeb(h);
  },
  stop() {
    if (isNative()) void sr?.stop();
    else webActive?.stop();
  },
};

/** Reads a reply aloud with an installed Italian voice. Resolves when it has finished. */
export async function speak(text: string, rate = 1): Promise<void> {
  if (isNative()) {
    try {
      const { TextToSpeech } = await import('@capacitor-community/text-to-speech');
      await TextToSpeech.speak({ text, lang: 'it-IT', rate });
    } catch {
      /* no Italian voice installed: the reply is on screen anyway */
    }
    return;
  }
  if (typeof speechSynthesis === 'undefined') return;
  const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('it') && v.localService);
  if (!voice) return;
  speechSynthesis.cancel();
  await new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = rate;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    speechSynthesis.speak(u);
  });
}

export function stopSpeaking(): void {
  if (isNative()) {
    void import('@capacitor-community/text-to-speech').then(({ TextToSpeech }) => TextToSpeech.stop()).catch(() => undefined);
    return;
  }
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
