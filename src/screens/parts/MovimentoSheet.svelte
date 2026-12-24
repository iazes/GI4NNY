<script lang="ts">
  // Write or change a movement by hand (SPEC §4.12): for when he cannot talk, or to fix what was heard.
  import { it } from '../../lib/i18n/it';
  import { toLocalIso } from '../../lib/assistant/when';
  import { config } from '../../lib/config/config.svelte';
  import { formatCents, parseCents } from '../../lib/format/money';
  import { store } from '../../lib/store/store.svelte';
  import type { Movimento, TipoMovimento } from '../../lib/store/models';
  import BigButton from '../../ui/BigButton.svelte';
  import Chip from '../../ui/Chip.svelte';
  import Field from '../../ui/Field.svelte';
  import Segmented from '../../ui/Segmented.svelte';
  import Sheet from '../../ui/Sheet.svelte';
  import { snack } from '../../ui/snack.svelte';

  type Props = { open: boolean; movimento?: Movimento; onclose: () => void };
  let { open, movimento, onclose }: Props = $props();

  let tipo = $state<TipoMovimento>('uscita');
  let importo = $state('');
  let voce = $state('');
  let descrizione = $state('');
  let giorno = $state('');
  let metodo = $state('');
  let error = $state('');

  // Fill the form each time the sheet opens.
  $effect(() => {
    if (!open) return;
    const m = movimento;
    tipo = m?.tipo ?? 'uscita';
    importo = m?.importoCents !== undefined ? formatCents(m.importoCents).replace(/^€\s/, '') : '';
    voce = m?.voce ?? '';
    descrizione = m?.descrizione ?? '';
    giorno = (m?.data ?? toLocalIso(new Date())).slice(0, 10);
    metodo = m?.metodo ?? '';
    error = '';
  });

  const voci = $derived(tipo === 'uscita' ? config.value.ledger.vociUscita : config.value.ledger.vociEntrata);
  const waiting = $derived(!!movimento?.inAttesaFattura && !importo.trim());

  function save() {
    const cents = importo.trim() ? parseCents(importo) : undefined;
    if (cents === null || (cents === undefined && !waiting)) return void (error = it.conti.form.badAmount);
    if (!voce) return void (error = it.conti.form.pickVoce);
    const stamp = toLocalIso(new Date());
    const data = `${giorno || stamp.slice(0, 10)}T${(movimento?.data ?? stamp).slice(11, 19) || '12:00:00'}`;
    const fields = {
      tipo, voce, data, importoCents: cents, descrizione: descrizione.trim() || undefined, metodo: metodo || undefined,
      inAttesaFattura: cents === undefined ? movimento?.inAttesaFattura : false,
    };
    const d = store.dati;
    if (movimento) {
      store.commit({ ...d, movimenti: d.movimenti.map((m) => (m.id === movimento.id ? { ...m, ...fields, updatedAt: stamp } : m)) });
    } else {
      const id = `m${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
      store.commit({ ...d, movimenti: [...d.movimenti, { id, createdAt: stamp, updatedAt: stamp, ...fields }] });
    }
    snack.show(it.conti.form.saved);
    onclose();
  }

  function remove() {
    if (!movimento) return;
    const id = movimento.id;
    const stamp = toLocalIso(new Date());
    const mark = (deletedAt: string | undefined) =>
      store.commit({ ...store.dati, movimenti: store.dati.movimenti.map((m) => (m.id === id ? { ...m, deletedAt, updatedAt: stamp } : m)) });
    mark(stamp);
    snack.show(it.conti.form.deleted, { label: it.common.undo, run: () => mark(undefined) });
    onclose();
  }
</script>

<Sheet {open} {onclose} title={movimento ? it.conti.form.editTitle : it.conti.form.newTitle}>
  <div class="form">
    <h2>{movimento ? it.conti.form.editTitle : it.conti.form.newTitle}</h2>
    <Segmented
      label={it.conti.form.kind}
      options={[{ value: 'uscita', label: it.conti.uscita }, { value: 'entrata', label: it.conti.entrata }]}
      value={tipo}
      onchange={(v) => {
        tipo = v as TipoMovimento;
        if (!voci.includes(voce)) voce = '';
      }}
    />
    <Field label={it.conti.form.amount} inputmode="decimal" bind:value={importo} placeholder={waiting ? it.conti.noAmount : it.conti.form.amountExample} />
    <p class="label">{it.conti.form.voce}</p>
    <div class="chips" role="radiogroup" aria-label={it.conti.form.voce}>
      {#each voci as v (v)}<Chip role="radio" selected={voce === v} onclick={() => (voce = v)}>{v}</Chip>{/each}
    </div>
    <Field label={it.conti.form.what} bind:value={descrizione} />
    <Field label={it.conti.form.day} type="date" bind:value={giorno} />
    {#if config.value.ledger.metodi.length}
      <p class="label">{it.conti.form.method}</p>
      <div class="chips" role="radiogroup" aria-label={it.conti.form.method}>
        {#each config.value.ledger.metodi as m (m)}<Chip role="radio" selected={metodo === m} onclick={() => (metodo = metodo === m ? '' : m)}>{m}</Chip>{/each}
      </div>
    {/if}
    {#if error}<p class="err" role="alert">{error}</p>{/if}
    <BigButton icon="check" onclick={save}>{it.common.save}</BigButton>
    {#if movimento}<BigButton variant="text" icon="trash" onclick={remove}>{it.conti.form.delete}</BigButton>{/if}
  </div>
</Sheet>

<style>
  .form { display: flex; flex-direction: column; gap: var(--s3); padding-bottom: var(--s4); }
  .label { font-size: var(--t-small); color: var(--ink-2); font-weight: 600; padding-inline: var(--s1); margin-bottom: calc(var(--s2) * -1); }
  .chips { display: flex; flex-wrap: wrap; gap: var(--s2); }
  .err { color: var(--danger); font-weight: 600; }
</style>
