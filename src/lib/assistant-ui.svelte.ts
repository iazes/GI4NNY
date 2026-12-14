// State of the assistant sheet: the conversation, the mic and the typed text.
// The bot itself is pure (src/lib/assistant/bot.ts); this file connects it to the store, voice and router.
import type { MicState } from '../ui/MicButton.svelte';
import { snack } from '../ui/snack.svelte';
import { apply } from './assistant/actions';
import { respond, savedText, type Reply, type Session } from './assistant/bot';
import { makeContext } from './assistant/context';
import { say } from './assistant/phrases.it';
import { config } from './config/config.svelte';
import { isNative } from './native/platform';
import { speak, speechInput, stopSpeaking, type SpeechError } from './native/speech';
import { router } from './router.svelte';
import { store } from './store/store.svelte';

export type Turn =
  | { id: number; from: 'me'; text: string }
  | { id: number; from: 'bot'; reply: Reply; state: 'open' | 'confirmed' | 'cancelled'; said?: string };

let seq = 0;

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
  private session: Session = {};

  private context() {
    return makeContext(config.value, config.profile, store.dati, new Date());
  }

  private trim() {
    const keep = Math.max(2, config.value.assistant.memoryTurns * 2);
    if (this.turns.length > keep) this.turns = this.turns.slice(-keep);
  }

  /** Opens the sheet. On the phone it will start listening at once (M4); in a browser the user taps the mic. */
  show() {
    this.open = true;
    if (isNative() && speechInput.available()) this.listen();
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

  /** Sends a phrase to the bot. Returns true when the bot understood it. */
  send(text = this.input): boolean {
    const said = text.trim();
    if (!said) return false;
    this.input = '';
    this.transcript = '';
    this.turns.push({ id: ++seq, from: 'me', text: said });
    const { reply, session } = respond(said, this.context(), this.session);
    this.session = session;
    this.turns.push({ id: ++seq, from: 'bot', reply, state: 'open' });
    this.trim();
    if (config.value.assistant.speakReplies) speak(reply.text, config.value.assistant.speechRate);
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
    if (!turn || turn.from !== 'bot' || turn.state !== 'open' || !turn.reply.confirm) return;
    const now = new Date();
    const out = apply(turn.reply.confirm.draft, store.dati, now);
    store.commit(out.dati);
    turn.state = 'confirmed';
    turn.said = savedText(turn.reply.confirm.draft, now);
    snack.show(turn.said, { label: say.see, run: () => this.go(out.route) });
    if (config.value.assistant.speakReplies) speak(turn.said, config.value.assistant.speechRate);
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

  listen() {
    if (this.mic === 'listening') {
      speechInput.stop();
      return;
    }
    if (!speechInput.available()) {
      this.mic = 'idle';
      snack.show(say.voiceUnavailable);
      this.focusInput += 1;
      return;
    }
    stopSpeaking();
    this.mic = 'listening';
    this.transcript = '';
    speechInput.start({
      onPartial: (t) => (this.transcript = t),
      onFinal: (t) => {
        this.mic = 'thinking';
        this.send(t);
      },
      onError: (e: SpeechError) => {
        this.mic = 'error';
        if (e === 'denied') snack.show(say.voiceDenied);
        else if (e === 'unavailable') snack.show(say.voiceUnavailable);
      },
      onEnd: () => {
        if (this.mic !== 'error') this.mic = 'idle';
      },
    });
  }
}

export const assistantUi = new AssistantUi();
