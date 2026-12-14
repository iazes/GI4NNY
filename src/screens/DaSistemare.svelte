<script lang="ts">
  import { it } from '../lib/i18n/it';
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
          <BigButton variant="secondary" icon="pencil">{it.daSistemare.fix}</BigButton>
        </Card>
      {/each}
    </StateGate>
  </div>
</div>
