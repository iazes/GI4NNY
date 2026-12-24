<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { assistantUi } from '../lib/assistant-ui.svelte';
  import { formatDayShort, formatTime } from '../lib/format/date';
  import { live } from '../lib/store/queries';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import StateGate from '../ui/StateGate.svelte';
  import TopBar from '../ui/TopBar.svelte';

  const list = $derived(live(store.dati.daSistemare));

  // "Sistema" hands the phrase to the assistant. If it understands, the item leaves the queue;
  // anything it would write still waits for Conferma in the conversation.
  function fix(id: string, testo: string) {
    assistantUi.show();
    void assistantUi.send(testo).then((ok) => ok && store.commit({ ...store.dati, daSistemare: store.dati.daSistemare.filter((x) => x.id !== id) }));
  }
</script>

<TopBar title={it.daSistemare.title} onback={() => router.back() || router.replace('/oggi')} />
<div class="scroll">
  <div class="page">
    <StateGate>
      {#if !list.length}
        <EmptyState icon="circle-check" title={it.daSistemare.emptyTitle} body={it.daSistemare.emptyBody} />
      {/if}
      {#each list as x (x.id)}
        <Card>
          <p class="small muted">{it.daSistemare.reasons[x.motivo]} · {formatDayShort(new Date(x.quando))}, {formatTime(new Date(x.quando))}</p>
          <p>{x.testo}</p>
          <BigButton variant="tonal" icon="audio-lines" onclick={() => fix(x.id, x.testo)}>{it.daSistemare.fix}</BigButton>
        </Card>
      {/each}
    </StateGate>
  </div>
</div>
