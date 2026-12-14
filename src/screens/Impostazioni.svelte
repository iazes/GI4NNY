<script lang="ts">
  import { Share } from '@capacitor/share';
  import { it } from '../lib/i18n/it';
  import { config } from '../lib/config/config.svelte';
  import { profiles } from '../lib/config/load';
  import { isNative } from '../lib/native/platform';
  import { router } from '../lib/router.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import Field from '../ui/Field.svelte';
  import Segmented from '../ui/Segmented.svelte';
  import { snack } from '../ui/snack.svelte';
  import Toggle from '../ui/Toggle.svelte';
  import TopBar from '../ui/TopBar.svelte';

  let name = $state(config.value.user.name);
  let newKey = $state('');
  let showKeyField = $state(false);
  let model = $state(config.value.ai.model);
  let errors = $state<string[]>([]);

  async function change(path: string, value: unknown) {
    errors = await config.update(path, value);
    if (!errors.length) snack.show(it.settings.saved);
  }
  async function saveKey() {
    if (newKey.trim().length < 20) return;
    await config.setApiKey(newKey);
    newKey = '';
    showKeyField = false;
    snack.show(it.onboarding.keySaved);
  }
  async function removeKey() {
    await config.removeApiKey();
    snack.show(it.settings.keyRemoved);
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
        <p>{it.settings.relock}</p>
        <Segmented
          label={it.settings.relock}
          options={minutes.map((m) => ({ value: String(m), label: it.settings.minutes(m) }))}
          value={String(config.value.security.relockAfterMinutes)}
          onchange={(v) => change('security.relockAfterMinutes', Number(v))}
        />
      </Card>
    </section>

    <section class="section">
      <h2>{it.settings.look}</h2>
      <Card>
        <p>{it.settings.theme}</p>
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
        <p>{it.settings.textSize}</p>
        <Segmented label={it.settings.textSize} options={sizes} value={String(config.value.ui.textScale)} onchange={(v) => change('ui.textScale', Number(v))} />
      </Card>
    </section>

    <section class="section">
      <h2>{it.settings.assistant}</h2>
      <Card flush>
        <Toggle label={it.settings.aiOn} checked={config.value.ai.enabled} onchange={(v) => change('ai.enabled', v)} />
      </Card>
      <Card>
        <p>{config.hasApiKey ? it.settings.keyStored : it.settings.keyMissing}</p>
        {#if showKeyField || !config.hasApiKey}
          <Field label={it.onboarding.keyLabel} type="password" placeholder={it.onboarding.keyPlaceholder} bind:value={newKey} />
          <BigButton icon="check" disabled={newKey.trim().length < 20} onclick={saveKey}>{it.common.save}</BigButton>
        {:else}
          <BigButton variant="secondary" icon="pencil" onclick={() => (showKeyField = true)}>{it.settings.changeKey}</BigButton>
          <BigButton variant="secondary" icon="trash" onclick={removeKey}>{it.settings.removeKey}</BigButton>
        {/if}
      </Card>
      <Card>
        <p>{it.settings.aiUsage}</p>
        <p class="muted small">{it.settings.aiUsageSoon}</p>
      </Card>
    </section>

    <section class="section">
      <h2>{it.settings.advanced}</h2>
      <Card>
        <Field label={it.settings.model} bind:value={model} oninput={() => model.trim() && change('ai.model', model.trim())} />
        <BigButton variant="secondary" icon="share-2" onclick={exportConfig}>{it.settings.exportConfig}</BigButton>
        <label class="file">
          <span class="fbtn"><span>{it.settings.importConfig}</span></span>
          <input type="file" accept="application/json,.json" onchange={importFile} />
        </label>
        {#each errors as e (e)}<p class="err" role="alert">{e}</p>{/each}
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
    border: 2px solid var(--line); border-radius: var(--r-md); background: var(--surface); font-weight: 600;
  }
</style>
