<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { toLocalIso } from '../lib/assistant/when';
  import { formatNumeric } from '../lib/format/date';
  import { clienteById, live } from '../lib/store/queries';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Field from '../ui/Field.svelte';
  import { snack } from '../ui/snack.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import StatusChip from '../ui/StatusChip.svelte';
  import TopBar from '../ui/TopBar.svelte';

  const d = $derived(store.dati);
  const x = $derived(live(d.documenti).find((v) => v.id === router.route.params[0]));
  const cliente = $derived(clienteById(d, x?.clienteId));
  const fornitore = $derived(d.fornitori.find((f) => f.id === x?.fornitoreId));

  // Documents are read by eye and typed by hand (no cloud reading). Until then they wait in "Da sistemare".
  let numero = $state('');
  let data = $state('');
  let dateError = $state('');
  $effect(() => {
    numero = x?.numero ?? '';
    data = x?.data ? formatNumeric(new Date(x.data)) : '';
  });

  function parseDate(s: string): Date | null {
    const m = s.trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/);
    if (!m) return null;
    const y = Number(m[3]!.length === 2 ? `20${m[3]}` : m[3]);
    const date = new Date(y, Number(m[2]) - 1, Number(m[1]));
    return date.getDate() === Number(m[1]) ? date : null;
  }

  function save() {
    if (!x) return;
    const when = data.trim() ? parseDate(data) : null;
    if (data.trim() && !when) return void (dateError = it.archivio.badDate);
    dateError = '';
    const now = toLocalIso(new Date());
    store.commit({
      ...d,
      documenti: d.documenti.map((v) =>
        v.id === x.id ? { ...v, numero: numero.trim() || undefined, data: when ? toLocalIso(when) : v.data, verificato: true, updatedAt: now } : v,
      ),
    });
    snack.show(it.archivio.savedChecked);
  }
</script>

<TopBar title={x?.titolo ?? it.archivio.title} eyebrow={x ? it.archivio.types[x.tipo] : undefined} onback={() => router.back() || router.replace('/archivio')} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !x}
        <EmptyState icon="file-question-mark" title={it.archivio.notFound} />
      {:else}
        <Card>
          {#if x.numero}<p class="big num">{it.archivio.number(x.numero)}</p>{/if}
          {#if x.data}<p class="num">{formatNumeric(new Date(x.data))}</p>{/if}
          {#if fornitore}<p class="muted">{fornitore.nome}</p>{/if}
          {#if cliente}<p><a href="#/clienti/{cliente.id}">{cliente.nome}</a></p>{/if}
          {#if !x.verificato}<div><StatusChip label={it.archivio.toCheck} icon="triangle-exclamation-point" tone="warn" /></div>{/if}
        </Card>
        {#if !x.verificato}
          <section class="section">
            <h2>{it.archivio.complete}</h2>
            <Card>
              <p class="muted">{it.archivio.completeHint}</p>
              <Field label={it.archivio.numberLabel} bind:value={numero} inputmode="numeric" />
              <Field label={it.archivio.dateLabel} bind:value={data} inputmode="numeric" placeholder={it.archivio.datePlaceholder} error={dateError} />
            </Card>
          </section>
          <BigButton icon="check" onclick={save}>{it.archivio.saveChecked}</BigButton>
        {:else}
          <BigButton variant="secondary" icon="share-2">{it.common.share}</BigButton>
        {/if}
      {/if}
    </StateGate>
  </div>
</div>

<style>
  .big { font-size: var(--t-display); font-weight: 600; line-height: 1.15; letter-spacing: -0.01em; }
</style>
