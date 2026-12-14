<script lang="ts">
  type Props = { label: string; value: string; unit?: string; error?: string; hideLabel?: boolean };
  let { label, value = $bindable(), unit, error, hideLabel = false }: Props = $props();
  const id = `n${Math.random().toString(36).slice(2, 8)}`;
</script>

<div class="nf">
  <label for={id} class:sr-only={hideLabel}>{label}</label>
  <div class="box" class:bad={!!error}>
    <input {id} bind:value inputmode="numeric" autocomplete="off" aria-invalid={error ? 'true' : undefined} />
    {#if unit}<span class="unit">{unit}</span>{/if}
  </div>
  {#if error}<p class="err">{error}</p>{/if}
</div>

<style>
  .nf { display: flex; flex-direction: column; gap: var(--s1); min-width: 0; }
  label { font-size: var(--t-small); color: var(--ink-2); font-weight: 600; padding-inline: var(--s1); }
  .box {
    display: flex; align-items: baseline; gap: var(--s2);
    min-height: var(--tap-primary);
    padding: 0 var(--s4);
    border-radius: var(--r-md);
    border: 1.5px solid var(--line);
    background: var(--surface);
  }
  .box:focus-within { border-color: var(--focus); outline: 3px solid var(--focus); }
  .bad { border-color: var(--danger); }
  input {
    flex: 1; min-width: 0; border: 0; background: transparent; outline: 0;
    font-size: var(--t-display); font-weight: 600; font-variant-numeric: tabular-nums;
    padding: var(--s2) 0;
  }
  .unit { color: var(--ink-2); font-size: var(--t-body); }
  .err { color: var(--danger); font-size: var(--t-small); font-weight: 600; }
</style>
