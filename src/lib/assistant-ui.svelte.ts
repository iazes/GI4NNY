// State of the assistant sheet: the conversation, the mic and the typed text.
// The bot itself is pure (src/lib/assistant/bot.ts); this file connects it to the store, voice and router.
import type { MicState } from '../ui/MicButton.svelte';
import { snack } from '../ui/snack.svelte';
import type { Reply, Session } from './assistant/bot';
import { say } from './assistant/phrases.it';
import { config } from './config/config.svelte';
import { isNative } from './native/platform';
import { speak, speechInput, stopSpeaking, type SpeechError } from './native/speech';
import { tick as hapticTick } from './native/haptics';
import { router } from './router.svelte';
import { store } from './store/store.svelte';

export type Turn =
  | { id: number; from: 'me'; text: string }
  | { id: number; from: 'bot'; reply: Reply; state: 'open' | 'confirmed' | 'cancelled'; said?: string };

let seq = 0;

type Engine = typeof import('./assistant/engine');
let engine: Engine | null = null;
/** Loads the bot chunk. Called when the sheet opens and while the phone is idle. */
export const loadEngine = (): Promise<Engine> => (engine ? Promise.resolve(engine) : import('./assistant/engine').then((m) => (engine = m)));

class AssistantUi {
  open = $state(false);
  mic = $state<MicState>('idle');
  /** Live text while listening. */
  transcript = $state('');
  /** What is in the text field. */
  input = $state('');
  turns = $state<Turn[]>([]);
  /** Set when "Correggi" puts a phrase back in the field, so the field can take focus. */
  focusInput = $state(0);
  /** Shown once before Android asks for the microphone: why, and that audio stays on the phone. */
  rationale = $state(false);
  private session: Session = {};

  private context(e: Engine) {
    return e.makeContext(config.value, config.profile, store.dati, new Date());
  }

  private trim() {
    const keep = Math.max(2, config.value.assistant.memoryTurns * 2);
    if (this.turns.length > keep) this.turns = this.turns.slice(-keep);
  }

  /** Opens the sheet. On the phone it will start listening at once (M4); in a browser the user taps the mic. */
  show() {
    this.open = true;
    void loadEngine();
    // On the phone the sheet opens already listening (TASKS M4).
    if (isNative() && speechInput.available()) void this.listen();
  }

  toggle() {
    if (this.open) this.close();
    else this.show();
  }

  close() {
    speechInput.stop();
    stopSpeaking();
    this.open = false;
    this.mic = 'idle';
    this.transcript = '';
  }

  /** Sends a phrase to the bot. Resolves true when the bot understood it. */
  async send(text = this.input): Promise<boolean> {
    const said = text.trim();
    if (!said) return false;
    this.input = '';
    this.transcript = '';
    this.turns.push({ id: ++seq, from: 'me', text: said });
    const e = await loadEngine();
    const { reply, session } = e.respond(said, this.context(e), this.session);
    this.session = session;
    this.turns.push({ id: ++seq, from: 'bot', reply, state: 'open' });
    this.trim();
    if (this.mic === 'thinking') this.mic = 'idle';
    void this.speakOut(reply.text);
    return reply.understood;
  }

  /** Opens the sheet with a phrase started in the text field ("misura Rossi "). */
  start(text: string) {
    this.open = true;
    this.input = text;
    this.focusInput += 1;
  }

  /** Conferma: the only place where the assistant writes. */
  confirm(id: number) {
    const turn = this.turns.find((t) => t.id === id);
    // A confirm card exists only after a reply, so the engine is loaded.
    if (!turn || turn.from !== 'bot' || turn.state !== 'open' || !turn.reply.confirm || !engine) return;
    const now = new Date();
    const out = engine.apply(turn.reply.confirm.draft, store.dati, now);
    store.commit(out.dati);
    turn.state = 'confirmed';
    turn.said = engine.savedText(turn.reply.confirm.draft, now);
    snack.show(turn.said, { label: say.see, run: () => this.go(out.route) });
    void this.speakOut(turn.said);
  }

  /** Reads a reply aloud when the user wants it; the mic shows "speaking" meanwhile. */
  private async speakOut(text: string) {
    if (!config.value.assistant.speakReplies) return;
    this.mic = 'speaking';
    await speak(text, config.value.assistant.speechRate);
    if (this.mic === 'speaking') this.mic = 'idle';
  }

  cancel(id: number) {
    const turn = this.turns.find((t) => t.id === id);
    if (!turn || turn.from !== 'bot' || turn.state !== 'open') return;
    turn.state = 'cancelled';
    turn.said = say.cancelled;
  }

  /** Correggi: the phrase goes back in the text field to be fixed and sent again. */
  correct(id: number) {
    const i = this.turns.findIndex((t) => t.id === id);
    const before = this.turns[i - 1];
    this.cancel(id);
    if (before?.from === 'me') this.input = before.text;
    this.focusInput += 1;
  }

  go(route: string) {
    this.close();
    router.go(route);
  }

  async listen() {
    if (this.mic === 'listening') {
      speechInput.stop();
      return;
    }
    stopSpeaking();
    if (!speechInput.available()) {
      this.mic = 'idle';
      snack.show(say.voiceUnavailable);
      this.focusInput += 1;
      return;
    }
    const perm = await speechInput.permission();
    if (perm === 'prompt') {
      this.rationale = true;
      return;
    }
    if (perm === 'denied') {
      snack.show(say.voiceDenied);
      this.focusInput += 1;
      return;
    }
    this.mic = 'listening';
    this.transcript = '';
    hapticTick();
    speechInput.start({
      onPartial: (t) => (this.transcript = t),
      onFinal: (t) => {
        this.mic = 'thinking';
        void this.send(t);
      },
      onError: (e: SpeechError) => {
        this.mic = 'error';
        if (e === 'denied') snack.show(say.voiceDenied);
        else if (e === 'unavailable') snack.show(say.voiceUnavailable);
      },
      onEnd: () => {
        hapticTick();
        if (this.mic === 'listening' || this.mic === 'error') this.mic = this.mic === 'error' ? 'error' : 'idle';
      },
    });
  }

  /** "Va bene" on the microphone explanation: Android asks, then we listen. */
  async allowMic() {
    this.rationale = false;
    const perm = await speechInput.requestPermission();
    if (perm === 'granted') void this.listen();
    else {
      snack.show(say.voiceDenied);
      this.focusInput += 1;
    }
  }

  /** "Scrivo" on the microphone explanation. */
  useKeyboard() {
    this.rationale = false;
    this.focusInput += 1;
  }
}

export const assistantUi = new AssistantUi();
