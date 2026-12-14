<script lang="ts">
  type Option = { value: string; label: string };
  type Props = { label: string; options: Option[]; value: string; onchange: (v: string) => void };
  let { label, options, value, onchange }: Props = $props();
</script>

<div class="seg" role="radiogroup" aria-label={label} style:grid-template-columns="repeat({options.length}, 1fr)">
  {#each options as o (o.value)}
    <button role="radio" aria-checked={value === o.value} class:on={value === o.value} onclick={() => onchange(o.value)}>{o.label}</button>
  {/each}
</div>

<style>
  .seg { display: grid; border: 2px solid var(--line); border-radius: var(--r-md); overflow: hidden; background: var(--surface); }
  button { min-height: var(--tap); padding: 0 var(--s2); font-weight: 600; font-size: var(--t-small); line-height: 1.2; }
  button + button { border-left: 1px solid var(--line-soft); }
  .on { background: var(--primary); color: var(--on-primary); }
</style>
