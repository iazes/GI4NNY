<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { live, matches } from '../lib/store/queries';
  import { store } from '../lib/store/store.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Field from '../ui/Field.svelte';
  import Row from '../ui/Row.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import TopBar from '../ui/TopBar.svelte';

  let q = $state('');
  const all = $derived(live(store.dati.clienti).sort((a, b) => a.nome.localeCompare(b.nome, 'it')));
  const list = $derived(q.trim() ? all.filter((c) => matches(`${c.nome} ${c.indirizzi.map((i) => i.testo).join(' ')}`, q)) : all);
</script>

<TopBar title={it.clienti.title} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !all.length}
        <EmptyState icon="users" title={it.clienti.emptyTitle} body={it.clienti.emptyBody} />
      {:else}
        <Field label={it.common.search} hideLabel type="search" placeholder={it.clienti.searchPlaceholder} bind:value={q} />
        {#if list.length}
          <Card flush>
            {#each list as c (c.id)}
              <Row
                title={c.nome}
                subtitle={c.telefoni[0] ?? it.common.noPhone}
                href="#/clienti/{c.id}"
                chevron
              />
            {/each}
          </Card>
        {:else}
          <EmptyState icon="search" title={it.clienti.noResults} />
        {/if}
      {/if}
    </StateGate>
  </div>
</div>
