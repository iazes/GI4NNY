<script lang="ts">
  import { brandIcons, lucideIcons, type BrandName, type LucideName } from './icons';

  type Props = { name: LucideName | BrandName; size?: number; brand?: boolean; label?: string };
  let { name, size = 24, brand = false, label }: Props = $props();

  const body = $derived(brand ? brandIcons[name as BrandName] : lucideIcons[name as LucideName]);
</script>

<svg
  class="icon"
  class:brand
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill={brand ? 'currentColor' : 'none'}
  stroke={brand ? 'none' : 'currentColor'}
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
>
  {@html body}
</svg>

<style>
  .icon { flex: none; display: block; }
</style>
