<script lang="ts">
  type Props = {
    label: string;
    value: string;
    type?: 'text' | 'search' | 'tel' | 'email' | 'password';
    placeholder?: string;
    multiline?: boolean;
    error?: string;
    inputmode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'search' | 'email';
    hideLabel?: boolean;
    autocomplete?: AutoFill;
    oninput?: () => void;
  };
  let {
    label, value = $bindable(), type = 'text', placeholder, multiline = false, error, inputmode, hideLabel = false, autocomplete = 'off', oninput,
  }: Props = $props();
  const id = `f${Math.random().toString(36).slice(2, 8)}`;
</script>

<div class="field">
  <label for={id} class:sr-only={hideLabel}>{label}</label>
  {#if multiline}
    <textarea {id} bind:value {placeholder} {autocomplete} rows="3" aria-invalid={error ? 'true' : undefined} {oninput}></textarea>
  {:else}
    <input {id} {type} bind:value {placeholder} {inputmode} {autocomplete} aria-invalid={error ? 'true' : undefined} {oninput} />
  {/if}
  {#if error}<p class="err">{error}</p>{/if}
</div>

<style>
  .field { display: flex; flex-direction: column; gap: var(--s1); }
  label { font-size: var(--t-small); color: var(--ink-2); }
  input, textarea {
    width: 100%;
    min-height: var(--tap);
    padding: var(--s3) var(--s4);
    border-radius: var(--r-sm);
    border: 2px solid var(--line);
    background: var(--surface);
    color: var(--ink);
    font-size: var(--t-body);
  }
  input::placeholder, textarea::placeholder { color: var(--ink-2); opacity: 0.8; }
  input:focus, textarea:focus { outline: 3px solid var(--primary); outline-offset: 0; border-color: var(--primary); }
  [aria-invalid='true'] { border-color: var(--danger); }
  .err { color: var(--danger); font-size: var(--t-small); font-weight: 600; }
</style>
