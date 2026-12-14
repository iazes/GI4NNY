<script lang="ts">
  type Props = { label: string; checked: boolean; onchange?: (v: boolean) => void };
  let { label, checked = $bindable(), onchange }: Props = $props();
</script>

<label class="toggle">
  <span class="text">{label}</span>
  <input
    type="checkbox"
    role="switch"
    bind:checked
    onchange={() => onchange?.(checked)}
  />
  <span class="track" aria-hidden="true"><span class="thumb"></span></span>
</label>

<style>
  .toggle { display: flex; align-items: center; gap: var(--s3); min-height: 64px; padding: var(--s2) var(--s4); background: var(--surface); }
  .text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .track {
    flex: none; width: 60px; height: 36px; border-radius: var(--r-full);
    background: var(--surface); border: 3px solid var(--line); position: relative;
    transition: background-color var(--d-fast) var(--ease-out), border-color var(--d-fast) var(--ease-out);
  }
  .thumb {
    position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: var(--r-full);
    background: var(--line); transition: transform var(--d-mid) var(--ease-out), background-color var(--d-fast) var(--ease-out);
  }
  input:checked + .track { background: var(--primary); border-color: var(--primary); }
  input:checked + .track .thumb { transform: translateX(24px); background: var(--on-primary); }
  input:focus-visible + .track { outline: 3px solid var(--primary); outline-offset: 2px; }
</style>
