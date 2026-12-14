<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { formatNumeric } from '../lib/format/date';
  import { live } from '../lib/store/queries';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import StatusChip from '../ui/StatusChip.svelte';
  import TopBar from '../ui/TopBar.svelte';
  import { certLook } from '../ui/status';

  const d = $derived(store.dati);
  const list = $derived(live(d.certificazioni));
  const lavoroTitolo = (id?: string) => d.lavori.find((l) => l.id === id)?.titolo ?? '';
</script>

<TopBar title={it.cert.title} onback={() => router.back() || router.replace('/lavori')} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !list.length}
        <EmptyState icon="stamp" title={it.cert.emptyTitle} body={it.cert.emptyBody} />
      {/if}
      {#each list as c (c.id)}
        {@const last = c.log[c.log.length - 1]}
        <Card>
          <div class="top">
            <p class="ddt num">{it.cert.ddt(c.ddtNumero ?? '')}</p>
            <StatusChip label={it.cert.states[c.stato]} icon={certLook[c.stato].icon} tone={certLook[c.stato].tone} />
          </div>
          <p class="muted">{lavoroTitolo(c.lavoroId)}</p>
          <p class="small muted">{last ? `${formatNumeric(new Date(last.quando))} · ${last.cosa}` : it.cert.noLog}</p>
          {#if c.stato === 'da_richiedere' || c.stato === 'non_trovata'}<BigButton variant="tonal" icon="file-plus">{it.cert.ask}</BigButton>{/if}
        </Card>
      {/each}
    </StateGate>
  </div>
</div>

<style>
  .top { display: flex; justify-content: space-between; align-items: center; gap: var(--s3); flex-wrap: wrap; }
  .ddt { font-size: var(--t-title); font-weight: 700; }
</style>
