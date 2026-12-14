<script lang="ts">
  import Icon from './Icon.svelte';
  import type { BrandName, LucideName } from './icons';

  type Props = {
    icon: LucideName | BrandName;
    label: string;
    brand?: boolean;
    variant?: 'plain' | 'filled';
    disabled?: boolean;
    onclick?: (e: MouseEvent) => void;
  };
  let { icon, label, brand = false, variant = 'plain', disabled = false, onclick }: Props = $props();
</script>

<button class="ib {variant}" aria-label={label} {disabled} {onclick}>
  <Icon name={icon} {brand} />
</button>

<style>
  .ib {
    width: var(--tap);
    height: var(--tap);
    border-radius: var(--r-full);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--ink);
    transition: transform var(--d-fast) var(--ease-out), background-color var(--d-fast) var(--ease-out);
  }
  .filled { background: var(--surface); border: 2px solid var(--line); }
  .ib:active:not(:disabled) { transform: scale(0.94); background: var(--line-soft); }
  .ib:disabled { opacity: 0.55; }
</style>
