<script lang="ts">
  import { Share } from '@capacitor/share';
  import { it } from '../lib/i18n/it';
  import { config } from '../lib/config/config.svelte';
  import { profiles } from '../lib/config/load';
  import { isNative } from '../lib/native/platform';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store/store.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import Chip from '../ui/Chip.svelte';
  import Field from '../ui/Field.svelte';
  import Row from '../ui/Row.svelte';
  import Segmented from '../ui/Segmented.svelte';
  import { snack } from '../ui/snack.svelte';
  import Toggle from '../ui/Toggle.svelte';
  import TopBar from '../ui/TopBar.svelte';

  let name = $state(config.value.user.name);
  let errors = $state<string[]>([]);

  async function change(path: string, value: unknown) {
    errors = await config.update(path, value);
    if (!errors.length) snack.show(it.settings.saved);
  }
  async function exportConfig() {
    const text = config.exportJson();
    if (isNative()) await Share.share({ title: 'GI4NNY', text });
    else await navigator.clipboard?.writeText(text);
    snack.show(it.settings.exported);
  }
  async function importFile(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    errors = await config.importJson(await file.text());
    if (!errors.length) snack.show(it.settings.imported);
  }

  const minutes = [0, 1, 2, 5, 15];
  const sizes = [
    { value: '1', label: it.settings.textSizes.normal },
    { value: '1.15', label: it.settings.textSizes.large },
    { value: '1.3', label: it.settings.textSizes.huge },
  ];
</script>

<TopBar title={it.settings.title} onback={() => router.back() || router.replace('/oggi')} />
<div class="scroll">
  <div class="page">
    <section class="section">
      <h2>{it.settings.profile}</h2>
      <Card>
        <Field label={it.settings.name} bind:value={name} oninput={() => change('user.name', name.trim())} />
        <Segmented
          label={it.settings.trade}
          options={profiles.map((p) => ({ value: p.id, label: p.label }))}
          value={config.value.profile}
          onchange={(v) => change('profile', v)}
        />
      </Card>
    </section>

    <section class="section">
      <h2>{it.settings.lock}</h2>
      <Card flush>
        <Toggle label={it.settings.lockOnOpen} checked={config.value.security.lockOnOpen} onchange={(v) => change('security.lockOnOpen', v)} />
        <Toggle label={it.settings.hideInRecents} checked={config.value.security.flagSecure} onchange={(v) => change('security.flagSecure', v)} />
      </Card>
      <Card>
        <p class="label">{it.settings.relock}</p>
        <div class="chips" role="radiogroup" aria-label={it.settings.relock}>
          {#each minutes as m (m)}
            <Chip role="radio" selected={config.value.security.relockAfterMinutes === m} onclick={() => change('security.relockAfterMinutes', m)}>{it.settings.minutes(m)}</Chip>
          {/each}
        </div>
      </Card>
    </section>

    <section class="section">
      <h2>{it.settings.look}</h2>
      <Card>
        <p class="label">{it.settings.theme}</p>
        <Segmented
          label={it.settings.theme}
          options={[
            { value: 'system', label: it.settings.themes.system },
            { value: 'light', label: it.settings.themes.light },
            { value: 'dark', label: it.settings.themes.dark },
          ]}
          value={config.value.ui.theme}
          onchange={(v) => change('ui.theme', v)}
        />
        <p class="label">{it.settings.textSize}</p>
        <Segmented label={it.settings.textSize} options={sizes} value={String(config.value.ui.textScale)} onchange={(v) => change('ui.textScale', Number(v))} />
      </Card>
    </section>

    <section class="section">
      <h2>{it.settings.assistant}</h2>
      <Card>
        <p class="muted">{it.settings.assistantNote}</p>
      </Card>
      <Card flush>
        <Toggle label={it.settings.speakReplies} checked={config.value.assistant.speakReplies} onchange={(v) => change('assistant.speakReplies', v)} />
      </Card>
    </section>

    <section class="section">
      <h2>{it.vetri.title}</h2>
      <Card flush>
        <Row title={it.vetriProfili.open} icon="calculator" tone="blue" href="#/profili-vetri" chevron />
      </Card>
    </section>

    <section class="section">
      <h2>{it.settings.advanced}</h2>
      <Card>
        <BigButton variant="secondary" icon="share-2" onclick={exportConfig}>{it.settings.exportConfig}</BigButton>
        <label class="file">
          <span class="fbtn"><span>{it.settings.importConfig}</span></span>
          <input type="file" accept="application/json,.json" onchange={importFile} />
        </label>
        {#each errors as e (e)}<p class="err" role="alert">{e}</p>{/each}
        {#if import.meta.env.DEV}
          <BigButton variant="secondary" icon="database" onclick={() => { store.loadDemo(); snack.show(it.settings.demoLoaded); }}>{it.settings.demoData}</BigButton>
        {/if}
      </Card>
    </section>
  </div>
</div>

<style>
  .err { color: var(--danger); font-weight: 600; }
  .file { position: relative; display: block; }
  .file input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
  .fbtn {
    min-height: var(--tap-primary); display: flex; align-items: center; justify-content: center;
    border-radius: var(--r-full); background: var(--fill); font-weight: 600;
  }
  .label { font-weight: 600; }
  .chips { display: flex; flex-wrap: wrap; gap: var(--s2); }
</style>
