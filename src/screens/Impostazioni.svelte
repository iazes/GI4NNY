<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { router } from '../lib/router.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import TopBar from '../ui/TopBar.svelte';
</script>

<TopBar title={it.settings.title} onback={() => router.back() || router.replace('/oggi')} />
<div class="scroll">
  <div class="page">
    <EmptyState icon="settings" title={it.settings.soon} />
  </div>
</div>
