// UI state of the assistant sheet. M4 connects voice, M5 connects the model.
import type { MicState } from '../ui/MicButton.svelte';

class AssistantUi {
  open = $state(false);
  mic = $state<MicState>('idle');
  transcript = $state('');
  answer = $state('');

  toggle() {
    this.open = !this.open;
    this.mic = this.open ? 'listening' : 'idle';
  }
  close() {
    this.open = false;
    this.mic = 'idle';
  }
}

export const assistantUi = new AssistantUi();
