<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { formatRelativeDay } from '../lib/format/date';
  import { formatCents } from '../lib/format/money';
  import { live, nomeCliente, STATI_LAVORO, totali } from '../lib/store/queries';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Icon from '../ui/Icon.svelte';
  import Row from '../ui/Row.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import StatusChip from '../ui/StatusChip.svelte';
  import TopBar from '../ui/TopBar.svelte';
  import { preventivoLook } from '../ui/status';

  const d = $derived(store.dati);
  const seg = $derived(router.route.query.get('v') === 'preventivi' ? 'preventivi' : 'lavori');
  const lavori = $derived(live(d.lavori));
  const preventivi = $derived(live(d.preventivi));
  const now = new Date();
  let showDone = $state(false);
  const setSeg = (v: string) => router.replace(`/lavori${v === 'preventivi' ? '?v=preventivi' : ''}`);
</script>

<TopBar title={it.lavori.title} />
<div class="scroll">
  <div class="page">
    <div class="seg" role="tablist">
      <button role="tab" aria-selected={seg === 'lavori'} class:on={seg === 'lavori'} onclick={() => setSeg('lavori')}>{it.lavori.segJobs}</button>
      <button role="tab" aria-selected={seg === 'preventivi'} class:on={seg === 'preventivi'} onclick={() => setSeg('preventivi')}>{it.lavori.segQuotes}</button>
    </div>

    <StateGate>
      {#if seg === 'lavori'}
        {#if !lavori.length}
          <EmptyState icon="hammer" title={it.lavori.emptyTitle} body={it.lavori.emptyBody} />
        {:else}
          {#each STATI_LAVORO as stato (stato)}
            {@const group = lavori.filter((l) => l.stato === stato)}
            {#if group.length}
              <section class="section">
                {#if stato === 'completato'}
                  <h2><button class="fold" onclick={() => (showDone = !showDone)} aria-expanded={showDone}><span>{it.lavori.groups[stato]} ({group.length})</span><Icon name={showDone ? 'chevron-down' : 'chevron-right'} size={20} /></button></h2>
                {:else}
                  <h2>{it.lavori.groups[stato]}</h2>
                {/if}
                {#if stato !== 'completato' || showDone}
                  <Card flush>
                    {#each group as l (l.id)}
                      <Row
                        title={l.titolo}
                        subtitle="{nomeCliente(d, l.clienteId)} · {l.dataPosa ? it.lavori.posa(formatRelativeDay(new Date(l.dataPosa), now)) : it.common.noDate}"
                        href="#/lavori/{l.id}"
                        chevron
                      />
                    {/each}
                  </Card>
                {/if}
              </section>
            {/if}
          {/each}
        {/if}
      {:else if !preventivi.length}
        <EmptyState icon="receipt" title={it.lavori.emptyQuotesTitle} body={it.lavori.emptyQuotesBody} />
      {:else}
        <Card flush>
          {#each preventivi as p (p.id)}
            <Row title={nomeCliente(d, p.clienteId)} subtitle="{it.preventivo.number(p.numero)} · {formatCents(totali(p).totale)}" href="#/preventivi/{p.id}" chevron>
              {#snippet trailing()}
                <StatusChip label={it.preventivo.states[p.stato]} icon={preventivoLook[p.stato].icon} tone={preventivoLook[p.stato].tone} />
              {/snippet}
            </Row>
          {/each}
        </Card>
      {/if}
    </StateGate>
  </div>
</div>

<style>
  .seg { display: grid; grid-template-columns: 1fr 1fr; border: 2px solid var(--line); border-radius: var(--r-md); overflow: hidden; background: var(--surface); }
  .seg button { min-height: var(--tap); font-weight: 600; }
  .seg .on { background: var(--primary); color: var(--on-primary); }
  .fold { min-height: var(--tap); font-weight: 600; color: inherit; text-align: left; width: 100%; display: flex; align-items: center; justify-content: space-between; gap: var(--s2); }
</style>
