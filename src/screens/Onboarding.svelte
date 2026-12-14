<script lang="ts">
  import { BiometricAuth } from '@aparajita/capacitor-biometric-auth';
  import { it } from '../lib/i18n/it';
  import { testApiKey, type KeyTest } from '../lib/assistant/api-key-test';
  import { config } from '../lib/config/config.svelte';
  import { profiles } from '../lib/config/load';
  import { lock } from '../lib/native/lock.svelte';
  import { isValidPin, pin } from '../lib/native/pin';
  import { isNative } from '../lib/native/platform';
  import { router } from '../lib/router.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Field from '../ui/Field.svelte';
  import Icon from '../ui/Icon.svelte';
  import Segmented from '../ui/Segmented.svelte';

  const TOTAL = 5;
  let step = $state(1);
  let name = $state(config.value.user.name);
  let apiKey = $state('');
  let keyResult = $state<KeyTest | 'saved' | null>(null);
  let testing = $state(false);
  let pin1 = $state('');
  let pin2 = $state('');
  let pinError = $state('');
  let lockNote = $state('');

  $effect(() => {
    if (step === 4) void lock.detect();
  });

  async function saveName() {
    const n = name.trim();
    await config.update('user.name', n);
    await config.update('user.callMe', n);
  }

  async function testKey() {
    testing = true;
    keyResult = await testApiKey(apiKey, config.value.ai.model);
    testing = false;
    if (keyResult === 'ok' || keyResult === 'offline') {
      await config.setApiKey(apiKey);
      if (keyResult === 'ok') await config.update('ai.enabled', true);
    }
  }

  async function tryUnlock() {
    lockNote = '';
    if (!isNative()) {
      lockNote = it.onboarding.lockTested;
      return;
    }
    try {
      await BiometricAuth.authenticate({
        reason: it.lock.reason,
        cancelTitle: it.common.cancel,
        allowDeviceCredential: true,
        androidTitle: it.lock.promptTitle,
        androidSubtitle: it.lock.promptSubtitle,
      });
      lockNote = it.onboarding.lockTested;
    } catch {
      lockNote = it.lock.failed;
    }
  }

  async function savePin() {
    pinError = '';
    if (!isValidPin(pin1)) return void (pinError = it.onboarding.pinInvalid);
    if (pin1 !== pin2) return void (pinError = it.onboarding.pinMismatch);
    await pin.set(pin1);
    pin1 = pin2 = '';
    await lock.detect();
    lockNote = it.onboarding.pinSaved;
  }

  async function next() {
    if (step === 1) await saveName();
    if (step < TOTAL) step += 1;
    else await finish();
  }
  async function finish() {
    await config.finishOnboarding();
    router.replace('/oggi');
  }
  const back = () => (step = Math.max(1, step - 1));

  const keyMessage = $derived(
    keyResult === 'ok' ? it.onboarding.keyOk
    : keyResult === 'invalid' || keyResult === 'forbidden' ? it.onboarding.keyBad
    : keyResult === 'limit' ? it.onboarding.keyOk
    : keyResult === 'offline' ? it.onboarding.keyOffline
    : '',
  );
  const canNext = $derived(step === 1 ? name.trim().length > 0 : true);
</script>

<div class="onb">
  <p class="count">{it.onboarding.step(step, TOTAL)}</p>

  <div class="body">
    {#if step === 1}
      <h1>{it.onboarding.nameTitle}</h1>
      <p class="muted">{it.onboarding.nameBody}</p>
      <Field label={it.onboarding.nameLabel} placeholder={it.onboarding.namePlaceholder} bind:value={name} autocomplete="given-name" />
    {:else if step === 2}
      <h1>{it.onboarding.tradeTitle}</h1>
      <p class="muted">{it.onboarding.tradeBody}</p>
      <Segmented
        label={it.settings.trade}
        options={profiles.map((p) => ({ value: p.id, label: p.label }))}
        value={config.value.profile}
        onchange={(v) => config.update('profile', v)}
      />
    {:else if step === 3}
      <h1>{it.onboarding.keyTitle}</h1>
      <p class="muted">{it.onboarding.keyBody}</p>
      <Field label={it.onboarding.keyLabel} placeholder={it.onboarding.keyPlaceholder} type="password" bind:value={apiKey} />
      <BigButton variant="secondary" icon="shield-check" loading={testing} disabled={apiKey.trim().length < 20} onclick={testKey}>{it.onboarding.keyTest}</BigButton>
      {#if keyMessage}<p class="note" role="status">{keyMessage}</p>{/if}
    {:else if step === 4}
      <h1>{it.onboarding.lockTitle}</h1>
      <p class="muted">{it.onboarding.lockBody}</p>
      {#if lock.method === 'device'}
        <p class="note"><Icon name="circle-check" size={24} /> {it.onboarding.lockDeviceOk}</p>
        <BigButton variant="secondary" icon="fingerprint-pattern" onclick={tryUnlock}>{it.onboarding.lockEnable}</BigButton>
      {:else}
        <h2>{lock.method === 'pin' ? it.onboarding.pinSaved : it.lock.unprotectedTitle}</h2>
        {#if lock.method !== 'pin'}
          <p class="muted">{it.lock.unprotectedBody}</p>
          <Field label={it.onboarding.pinTitle} type="password" inputmode="numeric" bind:value={pin1} error={pinError} />
          <Field label={it.onboarding.pinAgain} type="password" inputmode="numeric" bind:value={pin2} />
          <BigButton variant="secondary" icon="lock" disabled={pin1.length !== 6} onclick={savePin}>{it.common.save}</BigButton>
        {/if}
      {/if}
      {#if lockNote}<p class="note" role="status">{lockNote}</p>{/if}
    {:else}
      <h1>{it.onboarding.voiceTitle}</h1>
      <p class="muted">{it.onboarding.voiceBody}</p>
      <p class="soon"><Icon name="hourglass" size={24} /> {it.onboarding.soon}</p>
    {/if}
  </div>

  <div class="nav">
    <BigButton icon={step === TOTAL ? 'check' : undefined} disabled={!canNext} onclick={next}>{step === TOTAL ? it.onboarding.finish : it.onboarding.next}</BigButton>
    {#if step > 1}<BigButton variant="text" onclick={back}>{it.onboarding.back}</BigButton>{/if}
    {#if step === 3 || step === 4}<BigButton variant="text" onclick={next}>{it.onboarding.skip}</BigButton>{/if}
  </div>
</div>

<style>
  .onb {
    position: fixed; inset: 0; z-index: 40; background: var(--bg);
    padding: calc(env(safe-area-inset-top) + var(--s4)) var(--pad) calc(env(safe-area-inset-bottom) + var(--s4));
    display: flex; flex-direction: column; gap: var(--s4);
    max-width: var(--content-max); margin-inline: auto;
    overflow-y: auto;
  }
  .count { color: var(--ink-2); font-weight: 600; }
  .body { flex: 1; display: flex; flex-direction: column; gap: var(--s4); }
  h1 { font-size: var(--t-display); font-weight: 700; line-height: 1.15; }
  .note, .soon { display: flex; align-items: center; gap: var(--s2); font-weight: 600; }
  .nav { display: flex; flex-direction: column; gap: var(--s1); }
</style>
