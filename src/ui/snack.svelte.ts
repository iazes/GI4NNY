// One snackbar at a time, 4 seconds, one action at most.
export type SnackAction = { label: string; run: () => void };

class Snack {
  message = $state<string | null>(null);
  action = $state<SnackAction | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;

  show(message: string, action?: SnackAction) {
    clearTimeout(this.timer);
    this.message = message;
    this.action = action ?? null;
    this.timer = setTimeout(() => this.hide(), 4000);
  }
  hide() {
    clearTimeout(this.timer);
    this.message = null;
    this.action = null;
  }
}

export const snack = new Snack();
