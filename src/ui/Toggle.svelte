<script lang="ts">
  // Switch row. The whole row is the label, so the touch area is the full 64 px row.
  type Props = { label: string; checked: boolean; onchange?: (v: boolean) => void };
  let { label, checked = $bindable(), onchange }: Props = $props();
</script>

<label class="toggle">
  <span class="text">{label}</span>
  <input type="checkbox" role="switch" bind:checked onchange={() => onchange?.(checked)} />
  <span class="track" aria-hidden="true"><span class="thumb"></span></span>
</label>

<style>
  .toggle {
    position: relative;
    display: flex; align-items: center; gap: var(--s3);
    min-height: 68px; padding: var(--s2) var(--s4) var(--s2) calc(var(--s4) + 2px);
    background: var(--surface);
  }
  .toggle + :global(.toggle)::before { content: ''; position: absolute; top: 0; left: var(--s4); right: 0; border-top: 1px solid var(--hairline); }
  .text { flex: 1; min-width: 0; overflow-wrap: anywhere; font-weight: 500; }
  input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .track {
    flex: none; width: 60px; height: 36px; border-radius: var(--r-full);
    background: var(--fill); border: 2px solid var(--line); position: relative;
    transition: background-color var(--d-mid) var(--ease-out), border-color var(--d-mid) var(--ease-out);
  }
  .thumb {
    position: absolute; top: 2px; left: 2px; width: 28px; height: 28px; border-radius: var(--r-full);
    background: var(--surface); box-shadow: 0 1px 3px rgb(0 0 0 / 0.25);
    transition: transform var(--d-mid) var(--ease-out);
  }
  input:checked + .track { background: var(--ink); border-color: var(--ink); }
  input:checked + .track .thumb { transform: translateX(24px); background: var(--on-ink); }
  input:focus-visible + .track { outline: 3px solid var(--focus); outline-offset: 2px; }
</style>
