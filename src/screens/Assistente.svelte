<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { assistantUi } from '../lib/assistant-ui.svelte';
  import { formatSize } from '../lib/format/measure';
  import { router } from '../lib/router.svelte';
  import { snack } from '../ui/snack.svelte';
  import ConfirmCard from '../ui/ConfirmCard.svelte';
  import Field from '../ui/Field.svelte';
  import IconButton from '../ui/IconButton.svelte';
  import MicButton from '../ui/MicButton.svelte';
  import Sheet from '../ui/Sheet.svelte';

  let typed = $state('');
  // Dev only: #/oggi?demo=confirm shows a confirm card with sample numbers.
  const showDemoConfirm = $derived(router.route.query.get('demo') === 'confirm');
</script>

<Sheet open={assistantUi.open} onclose={() => assistantUi.close()} title={it.assistant.title}>
  <div class="assistant">
    <div class="microw"><MicButton state={assistantUi.mic} onclick={() => assistantUi.close()} /></div>
    {#if showDemoConfirm}
      <ConfirmCard
        fields={[
          { label: it.agenda.types.sopralluogo, value: 'Rossi, giovedì 18 alle 9:00' },
          { label: it.misure.title, value: formatSize(1200, 1450), big: true },
        ]}
        transcript="fissa un sopralluogo da rossi giovedì alle nove, finestra uno e venti per uno e quarantacinque"
        onconfirm={() => { snack.show(it.common.save); assistantUi.close(); }}
        oncorrect={() => {}}
        oncancel={() => assistantUi.close()}
      />
    {:else}
      <p class="transcript" aria-live="polite">{assistantUi.transcript || it.mic.listening}</p>
      {#if assistantUi.answer}<p class="answer">{assistantUi.answer}</p>{:else}<p class="muted hint">{it.assistant.emptyHint}</p>{/if}
    {/if}
    <div class="type">
      <Field label={it.mic.keyboard} hideLabel placeholder={it.mic.typePlaceholder} bind:value={typed} />
      <IconButton icon="send" label={it.mic.send} variant="filled" disabled={!typed.trim()} />
    </div>
  </div>
</Sheet>

<style>
  .assistant { display: flex; flex-direction: column; gap: var(--s4); }
  .microw { display: flex; justify-content: center; padding-top: var(--s2); }
  .transcript { font-size: var(--t-display); font-weight: 700; line-height: 1.15; min-height: 3.5rem; overflow-wrap: anywhere; }
  .answer { font-size: var(--t-title); }
  .hint { text-wrap: balance; }
  .type { display: grid; grid-template-columns: 1fr auto; gap: var(--s2); align-items: end; }
</style>
