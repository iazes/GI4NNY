<script lang="ts">
  import Icon from './Icon.svelte';

  type Props = {
    label: string;
    value: string;
    type?: 'text' | 'search' | 'tel' | 'email' | 'password' | 'date';
    placeholder?: string;
    multiline?: boolean;
    error?: string;
    inputmode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'search' | 'email';
    hideLabel?: boolean;
    autocomplete?: AutoFill;
    enterkeyhint?: 'send' | 'search' | 'done' | 'next' | 'go';
    oninput?: () => void;
    onenter?: () => void;
    input?: HTMLInputElement;
  };
  let {
    label, value = $bindable(), type = 'text', placeholder, multiline = false, error, inputmode, hideLabel = false, autocomplete = 'off',
    enterkeyhint, oninput, onenter, input = $bindable(),
  }: Props = $props();
  const id = `f${Math.random().toString(36).slice(2, 8)}`;
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && onenter) {
      e.preventDefault();
      onenter();
    }
  };
</script>

<div class="field" class:search={type === 'search'}>
  <label for={id} class:sr-only={hideLabel}>{label}</label>
  {#if type === 'search'}<span class="glass-icon" aria-hidden="true"><Icon name="search" size={22} /></span>{/if}
  {#if multiline}
    <textarea {id} bind:value {placeholder} {autocomplete} rows="3" aria-invalid={error ? 'true' : undefined} {oninput}></textarea>
  {:else}
    <input
      {id} {type} bind:value bind:this={input} {placeholder} {inputmode} {autocomplete} {enterkeyhint}
      aria-invalid={error ? 'true' : undefined} {oninput} onkeydown={key}
    />
  {/if}
  {#if error}<p class="err">{error}</p>{/if}
</div>

<style>
  .field { display: flex; flex-direction: column; gap: var(--s1); min-width: 0; }
  label { font-size: var(--t-small); color: var(--ink-2); font-weight: 600; padding-inline: var(--s1); }
  input, textarea {
    width: 100%;
    min-height: var(--tap);
    padding: var(--s3) var(--s4);
    border-radius: var(--r-md);
    border: 1.5px solid var(--line);
    background: var(--surface);
    color: var(--ink);
    font-size: var(--t-body);
  }
  input::placeholder, textarea::placeholder { color: var(--ink-2); opacity: 1; }
  input:focus, textarea:focus { outline: 3px solid var(--focus); outline-offset: 0; border-color: var(--focus); }
  [aria-invalid='true'] { border-color: var(--danger); }
  /* Search: capsule with a magnifier, like a system search field. */
  .search { position: relative; }
  .search input { border-radius: var(--r-full); padding-left: calc(var(--s4) + 30px); border-color: var(--hairline); box-shadow: var(--shadow-1); }
  .glass-icon { position: absolute; left: var(--s4); bottom: 17px; color: var(--ink-2); pointer-events: none; display: inline-flex; }
  .err { color: var(--danger); font-size: var(--t-small); font-weight: 600; }
</style>
