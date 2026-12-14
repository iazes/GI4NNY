<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { formatNumeric } from '../lib/format/date';
  import { live, matches, nomeCliente } from '../lib/store/queries';
  import type { TipoDocumento } from '../lib/store/models';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import Chip from '../ui/Chip.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Field from '../ui/Field.svelte';
  import Row from '../ui/Row.svelte';
  import Sheet from '../ui/Sheet.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import TopBar from '../ui/TopBar.svelte';
  import type { LucideName } from '../ui/icons';

  const d = $derived(store.dati);
  let q = $state('');
  let filter = $state<TipoDocumento | 'tutti'>('tutti');
  let adding = $state(false);

  const icons: Record<TipoDocumento, LucideName> = {
    preventivo: 'receipt-euro', fattura: 'file-text', ddt: 'truck', ordine: 'package', scheda_tecnica: 'file-text',
    certificazione: 'shield-check', doc_cliente: 'user', foto: 'image', altro: 'file-question-mark',
  };
  const all = $derived(live(d.documenti));
  const types = $derived([...new Set(all.map((x) => x.tipo))]);
  const list = $derived(
    all
      .filter((x) => filter === 'tutti' || x.tipo === filter)
      .filter((x) => !q.trim() || matches(`${x.titolo} ${x.numero ?? ''} ${nomeCliente(d, x.clienteId)}`, q))
      .sort((a, b) => (b.data ?? '').localeCompare(a.data ?? '')),
  );
</script>

<TopBar title={it.archivio.title} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !all.length}
        <EmptyState icon="archive" title={it.archivio.emptyTitle} body={it.archivio.emptyBody}>
          <BigButton icon="plus" onclick={() => (adding = true)}>{it.archivio.add}</BigButton>
        </EmptyState>
      {:else}
        <Field label={it.common.search} hideLabel type="search" placeholder={it.archivio.searchPlaceholder} bind:value={q} />
        <div class="chips" role="radiogroup" aria-label={it.archivio.filter}>
          <Chip role="radio" selected={filter === 'tutti'} onclick={() => (filter = 'tutti')}>{it.archivio.all}</Chip>
          {#each types as t (t)}
            <Chip role="radio" selected={filter === t} onclick={() => (filter = t)}>{it.archivio.types[t]}</Chip>
          {/each}
        </div>
        {#if list.length}
          <Card flush>
            {#each list as x (x.id)}
              <Row
                title={x.titolo}
                subtitle={[x.numero ? it.archivio.number(x.numero) : '', x.data ? formatNumeric(new Date(x.data)) : '', nomeCliente(d, x.clienteId)].filter(Boolean).join(' · ') || it.archivio.toCheck}
                icon={icons[x.tipo]}
                href="#/documenti/{x.id}"
                chevron
              />
            {/each}
          </Card>
        {:else}
          <EmptyState icon="search" title={it.archivio.noResults} />
        {/if}
        <BigButton icon="plus" onclick={() => (adding = true)}>{it.archivio.add}</BigButton>
      {/if}
    </StateGate>
  </div>
</div>

<Sheet open={adding} onclose={() => (adding = false)} title={it.archivio.add}>
  <div class="sheetbtns">
    <h2>{it.archivio.add}</h2>
    <p class="hint">{it.archivio.manualHint}</p>
    <BigButton variant="secondary" icon="camera">{it.archivio.camera}</BigButton>
    <BigButton variant="secondary" icon="image">{it.archivio.gallery}</BigButton>
    <BigButton variant="secondary" icon="file-text">{it.archivio.file}</BigButton>
  </div>
</Sheet>

<style>
  /* One scrolling row of filter chips, bleeding to the screen edges. */
  .chips {
    display: flex; gap: var(--s2); overflow-x: auto; scrollbar-width: none;
    margin-inline: calc(-1 * var(--pad)); padding: 4px var(--pad);
  }
  .chips > :global(*) { flex: none; }
  .sheetbtns { display: flex; flex-direction: column; gap: var(--s2); padding-bottom: var(--s2); }
  .hint { color: var(--ink-2); }
  h2 { font-size: var(--t-title); font-weight: 700; }
</style>
