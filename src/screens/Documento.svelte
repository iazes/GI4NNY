<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { formatNumeric } from '../lib/format/date';
  import { clienteById, live } from '../lib/store/queries';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import StatusChip from '../ui/StatusChip.svelte';
  import TopBar from '../ui/TopBar.svelte';

  const d = $derived(store.dati);
  const x = $derived(live(d.documenti).find((v) => v.id === router.route.params[0]));
  const cliente = $derived(clienteById(d, x?.clienteId));
  const fornitore = $derived(d.fornitori.find((f) => f.id === x?.fornitoreId));
</script>

<TopBar title={x?.titolo ?? it.archivio.title} onback={() => router.back() || router.replace('/archivio')} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !x}
        <EmptyState icon="file-question-mark" title={it.archivio.notFound} />
      {:else}
        <Card>
          <p class="type">{it.archivio.types[x.tipo]}</p>
          {#if x.numero}<p class="big num">{it.archivio.number(x.numero)}</p>{/if}
          {#if x.data}<p class="num">{formatNumeric(new Date(x.data))}</p>{/if}
          {#if fornitore}<p class="muted">{fornitore.nome}</p>{/if}
          {#if cliente}<p><a href="#/clienti/{cliente.id}">{cliente.nome}</a></p>{/if}
          {#if !x.verificato}<StatusChip label={it.archivio.toCheck} icon="triangle-exclamation-point" tone="warn" />{/if}
        </Card>
        <BigButton icon="share-2">{it.common.save}</BigButton>
      {/if}
    </StateGate>
  </div>
</div>

<style>
  .type { color: var(--ink-2); }
  .big { font-size: var(--t-display); font-weight: 700; line-height: 1.15; }
</style>
