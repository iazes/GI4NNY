<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { addDays, formatDayLong, formatTime, sameDay, startOfDay } from '../lib/format/date';
  import { mapsHref } from '../lib/native/intents';
  import { live, nomeCliente } from '../lib/store/queries';
  import { store } from '../lib/store/store.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import IconButton from '../ui/IconButton.svelte';
  import Row from '../ui/Row.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import TopBar from '../ui/TopBar.svelte';

  const d = $derived(store.dati);
  const today = startOfDay(new Date());
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  const eventi = $derived(live(d.eventi).filter((e) => !e.fatto));
  const groups = $derived(
    days
      .map((day) => ({ day, list: eventi.filter((e) => sameDay(new Date(e.inizio), day)).sort((a, b) => a.inizio.localeCompare(b.inizio)) }))
      .filter((g) => g.list.length),
  );
</script>

<TopBar title={it.agenda.title} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !groups.length}
        <EmptyState icon="calendar-days" title={it.agenda.emptyTitle} body={it.agenda.emptyBody} />
      {/if}
      {#each groups as g (g.day.getTime())}
        <section class="section">
          <h2>{formatDayLong(g.day)}</h2>
          <Card flush>
            {#each g.list as e (e.id)}
              <Row title={e.titolo} subtitle="{it.agenda.types[e.tipo]}{e.clienteId ? ` · ${nomeCliente(d, e.clienteId)}` : ''}">
                {#snippet trailing()}
                  <span class="time num">{formatTime(new Date(e.inizio))}</span>
                  {#if e.indirizzo}<IconButton icon="map-pin" label={it.agenda.maps} onclick={() => (location.href = mapsHref(e.indirizzo!))} />{/if}
                {/snippet}
              </Row>
            {/each}
          </Card>
        </section>
      {/each}
    </StateGate>
  </div>
</div>

<style>
  .time { font-size: var(--t-title); font-weight: 700; }
</style>
