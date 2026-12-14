<script lang="ts">
  // Segmented control: grey capsule track, the chosen segment is ink filled (like the reference).
  type Option = { value: string; label: string };
  type Props = { label: string; options: Option[]; value: string; onchange: (v: string) => void };
  let { label, options, value, onchange }: Props = $props();
</script>

<div class="seg" role="radiogroup" aria-label={label} style:grid-template-columns="repeat({options.length}, minmax(0, 1fr))">
  {#each options as o (o.value)}
    <button role="radio" aria-checked={value === o.value} class:on={value === o.value} onclick={() => onchange(o.value)}>{o.label}</button>
  {/each}
</div>

<style>
  .seg {
    display: grid;
    gap: 2px;
    padding: 4px;
    border-radius: var(--r-full);
    background: var(--fill);
    border: 1px solid var(--hairline);
  }
  button {
    min-height: var(--tap);
    padding: 0 var(--s2);
    border-radius: var(--r-full);
    font-weight: 600;
    font-size: var(--t-small);
    line-height: 1.15;
    color: var(--ink);
    overflow-wrap: anywhere;
    transition: background-color var(--d-mid) var(--ease-out), color var(--d-mid) var(--ease-out);
  }
  .on { background: var(--ink); color: var(--on-ink); box-shadow: var(--shadow-1); }
  button:active:not(.on) { background: var(--hairline); }
</style>
