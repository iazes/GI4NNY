<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { formatDayShort } from '../lib/format/date';
  import { mapsHref } from '../lib/native/intents';
  import { clienteById, live } from '../lib/store/queries';
  import { contoLavoro } from '../lib/calc/conti';
  import { config } from '../lib/config/config.svelte';
  import { formatCents } from '../lib/format/money';
  import { toLocalIso } from '../lib/assistant/when';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Icon from '../ui/Icon.svelte';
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
  const soldi = $derived(l ? contoLavoro(d.movimenti, l.id) : null);
  const hasMoney = $derived(!!soldi && (soldi.entrateCents > 0 || soldi.usciteCents > 0 || soldi.senzaImporto > 0));

  /** Tick a thing to bring as taken (or back). Saved like every other change. */
  function toggle(id: string) {
    if (!l) return;
    const stamp = toLocalIso(new Date());
    store.commit({
      ...d,
      lavori: d.lavori.map((x) =>
        x.id === l.id ? { ...x, updatedAt: stamp, daPortare: (x.daPortare ?? []).map((p) => (p.id === id ? { ...p, fatto: !p.fatto } : p)) } : x,
      ),
    });
  }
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
          <h2>{it.lavori.bring}</h2>
          <Card flush>
            {#each l.daPortare ?? [] as p (p.id)}
              <button class="bring" class:done={p.fatto} aria-pressed={p.fatto} aria-label={p.fatto ? it.lavori.bringDone(p.testo) : it.lavori.bringTodo(p.testo)} onclick={() => toggle(p.id)}>
                <span class="box" aria-hidden="true">{#if p.fatto}<Icon name="check" size={20} />{/if}</span>
                <span class="bring-text">{p.testo}</span>
              </button>
            {:else}
              <Row title={it.lavori.bringEmpty(config.value.assistant.spokenName || config.value.assistant.displayName)} icon="backpack" tone="amber" />
            {/each}
          </Card>
        </section>

        {#if hasMoney && soldi}
          <section class="section">
            <h2>{it.lavori.money}</h2>
            <Card>
              <dl class="money num">
                <div><dt>{it.lavori.moneyIn}</dt><dd>{formatCents(soldi.entrateCents)}</dd></div>
                <div><dt>{it.lavori.moneyOut}</dt><dd>{formatCents(soldi.usciteCents)}</dd></div>
                <div class="rest"><dt>{it.lavori.moneyRest}</dt><dd>{formatCents(soldi.margineCents)}</dd></div>
              </dl>
              {#if soldi.senzaImporto}<p class="hint">{it.lavori.moneyWaiting(soldi.senzaImporto)}</p>{/if}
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
  .bring {
    display: flex; align-items: center; gap: var(--s3); width: 100%; min-height: var(--tap);
    padding: var(--s3) var(--s4); background: none; border: 0; border-top: 1px solid var(--hairline);
    font: inherit; color: var(--ink); text-align: left;
  }
  .bring:first-child { border-top: 0; }
  .box {
    flex: none; width: 32px; height: 32px; border-radius: var(--r-full);
    border: 2px solid var(--ink-2); display: inline-grid; place-items: center;
  }
  .bring.done .box { background: var(--ink); border-color: var(--ink); color: var(--surface); }
  .bring.done .bring-text { color: var(--ink-2); text-decoration: line-through; }
  .bring-text { overflow-wrap: anywhere; font-weight: 600; }
  .money { display: grid; gap: var(--s2); margin: 0; }
  .money div { display: flex; justify-content: space-between; gap: var(--s3); }
  .money dt { color: var(--ink-2); }
  .money dd { margin: 0; font-weight: 600; }
  .money .rest dd { font-size: var(--t-title); font-weight: 700; }
  .hint { font-size: var(--t-small); color: var(--ink-2); margin-top: var(--s2); }
</style>
