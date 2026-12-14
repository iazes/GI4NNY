// Voice in and out, on the phone only. No network speech service is ever used.
//
// Input (speech to text):
// - TODO(M4): on Android use the on-device SpeechRecognizer through `@capgo/capacitor-speech-recognition`
//   (language it-IT, partial results, prefer offline; check the plugin .d.ts before wiring it).
//   Android's WebView has no Web Speech API, so until M4 the phone offers the keyboard only.
// - In a desktop browser (dev) the Web Speech API is used only when it can run on the device
//   (`processLocally`). Chrome's default recognizer sends audio to a server, so without on-device
//   support we report "unavailable" instead of falling back to it.
//
// Output (text to speech): `speechSynthesis` with a local Italian voice only (`localService`).
// TODO(M4): native TTS through `@capacitor-community/text-to-speech`.
import { isNative } from './platform';

export type SpeechError = 'unavailable' | 'denied' | 'no-speech' | 'failed';

export interface ListenHandlers {
  onPartial: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (e: SpeechError) => void;
  onEnd: () => void;
}

export interface SpeechInput {
  available(): boolean;
  start(h: ListenHandlers): void;
  stop(): void;
}

// Minimal typing of the Web Speech API: it is not in TypeScript's DOM lib everywhere.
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
  // Only the on-device recognizer is allowed: no audio may leave the phone.
  return Ctor && 'processLocally' in Ctor.prototype ? Ctor : null;
}

let active: Recognition | null = null;

export const speechInput: SpeechInput = {
  available: () => !isNative() && webRecognition() !== null,
  start(h) {
    const Ctor = webRecognition();
    if (!Ctor || isNative()) {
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
      active = null;
      h.onEnd();
    };
    active = r;
    try {
      r.start();
    } catch {
      h.onError('failed');
      h.onEnd();
    }
  },
  stop() {
    active?.stop();
  },
};

/** Reads a reply aloud with a local Italian voice, if the device has one. Never a network voice. */
export function speak(text: string, rate = 1): void {
  if (typeof speechSynthesis === 'undefined') return;
  const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('it') && v.localService);
  if (!voice) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = rate;
  speechSynthesis.speak(u);
}

export function stopSpeaking(): void {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
