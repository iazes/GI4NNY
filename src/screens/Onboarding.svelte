<script lang="ts">
  import { BiometricAuth } from '@aparajita/capacitor-biometric-auth';
  import { it } from '../lib/i18n/it';
  import { config } from '../lib/config/config.svelte';
  import { profiles } from '../lib/config/load';
  import { lock } from '../lib/native/lock.svelte';
  import { isValidPin, pin } from '../lib/native/pin';
  import { isNative } from '../lib/native/platform';
  import { router } from '../lib/router.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Field from '../ui/Field.svelte';
  import Icon from '../ui/Icon.svelte';
  import { examples } from '../lib/assistant/phrases.it';
  import { loadEngine } from '../lib/assistant-ui.svelte';
  import { initSpeech, speak, speechInput } from '../lib/native/speech';
  import { store } from '../lib/store/store.svelte';
  import MicButton, { type MicState } from '../ui/MicButton.svelte';
  import Segmented from '../ui/Segmented.svelte';

  const TOTAL = 4;

  // Last step: try the voice once ("cosa ho oggi"), answered and read aloud (TASKS M4).
  let voiceOk = $state(speechInput.available());
  void initSpeech().then((ok) => (voiceOk = ok || speechInput.available()));
  let tryMic = $state<MicState>('idle');
  let heard = $state('');
  let answer = $state('');
  async function tryVoice() {
    if (tryMic === 'listening') return speechInput.stop();
    if ((await speechInput.permission()) !== 'granted' && (await speechInput.requestPermission()) !== 'granted') {
      voiceOk = false;
      return;
    }
    tryMic = 'listening';
    heard = '';
    speechInput.start({
      onPartial: (t) => (heard = t),
      onFinal: async (t) => {
        heard = t;
        tryMic = 'thinking';
        const e = await loadEngine();
        const ctx = e.makeContext(config.value, config.profile, store.dati, new Date());
        answer = e.respond(t, ctx).reply.text;
        tryMic = 'speaking';
        await speak(answer, config.value.assistant.speechRate);
        tryMic = 'idle';
      },
      onError: () => (tryMic = 'error'),
      onEnd: () => {
        if (tryMic === 'listening') tryMic = 'idle';
      },
    });
  }
  let step = $state(1);
  let name = $state(config.value.user.name);
  let pin1 = $state('');
  let pin2 = $state('');
  let pinError = $state('');
  let lockNote = $state('');

  $effect(() => {
    if (step === 3) void lock.detect();
  });

  async function saveName() {
    const n = name.trim();
    await config.update('user.name', n);
    await config.update('user.callMe', n);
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

  const canNext = $derived(step === 1 ? name.trim().length > 0 : true);
</script>

<div class="onb">
  <div class="progress" aria-hidden="true">
    {#each Array.from({ length: TOTAL }, (_, i) => i + 1) as n (n)}<span class:done={n <= step}></span>{/each}
  </div>
  <p class="count">{it.onboarding.step(step, TOTAL)}</p>

  <div class="body">
    <span class="hero t-{['peach', 'blue', 'green', 'lilac'][step - 1]}" aria-hidden="true">
      <Icon name={(['user', 'hammer', 'lock', 'audio-lines'] as const)[step - 1]!} size={32} />
    </span>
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
      <h1>{it.onboarding.botTitle(config.value.assistant.spokenName || config.value.assistant.displayName)}</h1>
      <p class="muted">{it.onboarding.botBody}</p>
      <ul class="examples">
        {#each examples.help.slice(0, 4) as ex (ex)}<li>{ex}</li>{/each}
      </ul>
      {#if voiceOk}
        <div class="try">
          <MicButton size="inline" state={tryMic} onclick={() => void tryVoice()} />
          <div>
            <p class="try-title">{it.onboarding.voiceTry}</p>
            <p class="muted">{heard || it.onboarding.voiceTryHint}</p>
          </div>
        </div>
        {#if answer}<p class="answer" role="status">{answer}</p>{/if}
      {:else}
        <p class="soon"><Icon name="keyboard" size={24} /> {it.onboarding.voiceSoon}</p>
      {/if}
    {/if}
  </div>

  <div class="nav">
    <BigButton icon={step === TOTAL ? 'check' : undefined} disabled={!canNext} onclick={next}>{step === TOTAL ? it.onboarding.finish : it.onboarding.next}</BigButton>
    {#if step > 1}<BigButton variant="text" onclick={back}>{it.onboarding.back}</BigButton>{/if}
    {#if step === 3}<BigButton variant="text" onclick={next}>{it.onboarding.skip}</BigButton>{/if}
  </div>
</div>

<style>
  .onb {
    position: fixed; inset: 0; z-index: 40;
    padding: calc(env(safe-area-inset-top) + var(--s4)) var(--pad) calc(env(safe-area-inset-bottom) + var(--s4));
    display: flex; flex-direction: column; gap: var(--s3);
    max-width: var(--content-max); margin-inline: auto;
    overflow-y: auto;
  }
  .progress { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .progress span { height: 6px; border-radius: var(--r-full); background: var(--fill); border: 1px solid var(--hairline); }
  .progress .done { background: var(--ink); border-color: var(--ink); }
  .count { color: var(--ink-2); font-weight: 600; font-size: var(--t-small); }
  .body { flex: 1; display: flex; flex-direction: column; gap: var(--s4); padding-top: var(--s5); }
  .hero { width: 72px; height: 72px; border-radius: var(--r-full); display: grid; place-items: center; color: var(--ink); border: 1px solid var(--hairline); }
  .t-peach { background: var(--tint-peach); }
  .t-blue { background: var(--tint-blue); }
  .t-green { background: var(--tint-green); }
  .t-lilac { background: var(--tint-lilac); }
  h1 { font-size: var(--t-large); font-weight: 700; line-height: 1.12; letter-spacing: -0.02em; }
  h2 { font-size: var(--t-title); font-weight: 700; }
  .try { display: flex; align-items: center; gap: var(--s3); }
  .try-title { font-weight: 700; }
  .answer { padding: var(--s3) var(--s4); border-radius: var(--r-lg); background: var(--surface); border: 1px solid var(--hairline); }
  .note, .soon { display: flex; align-items: center; gap: var(--s2); font-weight: 600; }
  .examples {
    list-style: none; margin: 0; padding: var(--s2) var(--s4); display: flex; flex-direction: column;
    background: var(--surface); border: 1px solid var(--hairline); border-radius: var(--r-lg); box-shadow: var(--shadow-1);
  }
  .examples li { padding: var(--s3) 0; font-weight: 600; }
  .examples li + li { border-top: 1px solid var(--hairline); }
  .nav { display: flex; flex-direction: column; gap: var(--s1); }
</style>
