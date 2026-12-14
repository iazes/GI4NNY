<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { formatDayShort } from '../lib/format/date';
  import { mapsHref } from '../lib/native/intents';
  import { clienteById, live } from '../lib/store/queries';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Row from '../ui/Row.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import StatusChip from '../ui/StatusChip.svelte';
  import TopBar from '../ui/TopBar.svelte';
  import { certLook, lavoroLook } from '../ui/status';

  const d = $derived(store.dati);
  const l = $derived(live(d.lavori).find((x) => x.id === router.route.params[0]));
  const cliente = $derived(clienteById(d, l?.clienteId));
  const prev = $derived(live(d.preventivi).find((p) => p.id === l?.preventivoId));
  const certs = $derived(live(d.certificazioni).filter((c) => c.lavoroId === l?.id));
  const address = $derived(l?.indirizzoPosa ?? cliente?.indirizzi[0]?.testo);
</script>

<TopBar title={l?.titolo ?? it.lavori.title} onback={() => router.back() || router.replace('/lavori')} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !l}
        <EmptyState icon="hammer" title={it.lavori.notFound} />
      {:else}
        <div class="head">
          <StatusChip label={it.lavori.states[l.stato]} icon={lavoroLook[l.stato].icon} tone={lavoroLook[l.stato].tone} />
          {#if cliente}<a class="client" href="#/clienti/{cliente.id}">{cliente.nome}</a>{/if}
          <p class="when num">{l.dataPosa ? it.lavori.posa(formatDayShort(new Date(l.dataPosa))) : it.common.noDate}</p>
        </div>

        {#if address}
          <section class="section">
            <h2>{it.lavori.address}</h2>
            <Card>
              <p>{address}</p>
              <BigButton variant="secondary" icon="navigation" onclick={() => (location.href = mapsHref(address))}>{it.clienti.navigate}</BigButton>
            </Card>
          </section>
        {/if}

        <section class="section">
          <h2>{it.lavori.quote}</h2>
          <Card flush>
            {#if prev}<Row title={it.preventivo.number(prev.numero)} subtitle={it.preventivo.states[prev.stato]} href="#/preventivi/{prev.id}" chevron />{:else}<Row title={it.clienti.nothingYet} />{/if}
          </Card>
        </section>

        <section class="section">
          <h2>{it.lavori.certs}</h2>
          <Card flush>
            {#each certs as c (c.id)}
              <Row title={it.cert.ddt(c.ddtNumero ?? '')} href="#/certificazioni" chevron>
                {#snippet trailing()}<StatusChip label={it.cert.states[c.stato]} icon={certLook[c.stato].icon} tone={certLook[c.stato].tone} />{/snippet}
              </Row>
            {:else}<Row title={it.clienti.nothingYet} />{/each}
          </Card>
        </section>

        <BigButton variant="secondary" icon="repeat">{it.lavori.changeState}</BigButton>
      {/if}
    </StateGate>
  </div>
</div>

<style>
  .head { display: flex; flex-direction: column; align-items: flex-start; gap: var(--s2); }
  .client { font-size: var(--t-title); font-weight: 700; text-underline-offset: 4px; overflow-wrap: anywhere; }
  .when { font-size: var(--t-display); font-weight: 700; line-height: 1.15; }
</style>
