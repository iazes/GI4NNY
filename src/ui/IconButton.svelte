<script lang="ts">
  import Icon from './Icon.svelte';
  import type { BrandName, LucideName } from './icons';

  // Round icon button. The circle is 48 px; the touch area is the whole 56 px box (hard rule).
  type Props = {
    icon: LucideName | BrandName;
    label: string;
    brand?: boolean;
    variant?: 'plain' | 'filled' | 'ink';
    disabled?: boolean;
    onclick?: (e: MouseEvent) => void;
  };
  let { icon, label, brand = false, variant = 'plain', disabled = false, onclick }: Props = $props();
</script>

<button class="ib {variant}" aria-label={label} {disabled} {onclick}>
  <span class="disc" aria-hidden="true"></span>
  <Icon name={icon} {brand} />
</button>

<style>
  .ib {
    position: relative;
    flex: none;
    width: var(--tap);
    height: var(--tap);
    display: inline-grid;
    place-items: center;
    color: var(--ink);
    border-radius: var(--r-full);
  }
  .ib > :global(svg) { position: relative; }
  .disc {
    position: absolute;
    inset: calc((var(--tap) - var(--icon-btn)) / 2);
    border-radius: var(--r-full);
    transition: transform var(--d-fast) var(--ease-out), background-color var(--d-fast) var(--ease-out);
  }
  .plain .disc { background: var(--fill); }
  .filled .disc { background: var(--surface); border: 1px solid var(--hairline); box-shadow: var(--shadow-1); }
  .ink { color: var(--on-ink); }
  .ink .disc { background: var(--ink); }
  .ib:active:not(:disabled) .disc { transform: scale(0.92); }
  .plain:active:not(:disabled) .disc { background: var(--hairline); }
  .ib:disabled { opacity: 0.45; }
</style>
