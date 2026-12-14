<script lang="ts">
  import { it } from '../lib/i18n/it';
  import { lock } from '../lib/native/lock.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Field from '../ui/Field.svelte';
  import Icon from '../ui/Icon.svelte';

  let code = $state('');
  async function submitPin() {
    const ok = await lock.unlockWithPin(code);
    if (!ok) code = '';
  }
</script>

<div class="lock">
  <div class="brand">
    <span class="mark"><Icon name="lock" size={40} /></span>
    <h1>{it.lock.title}</h1>
  </div>
  <div class="actions">
    {#if lock.method === 'pin'}
      <Field label={it.lock.pinLabel} type="password" inputmode="numeric" bind:value={code} autocomplete="off" />
      <BigButton icon="fingerprint-pattern" loading={lock.busy} disabled={code.length !== 6} onclick={submitPin}>{it.lock.unlock}</BigButton>
    {:else}
      <BigButton icon="fingerprint-pattern" loading={lock.busy} onclick={() => lock.unlock()}>{it.lock.unlock}</BigButton>
    {/if}
    {#if lock.message}<p class="msg" role="alert">{lock.message}</p>{/if}
  </div>
</div>

<style>
  /* No background: the app glows show through (nothing else is rendered while locked). */
  .lock {
    position: fixed; inset: 0; z-index: 50;
    padding: env(safe-area-inset-top) var(--pad) env(safe-area-inset-bottom);
    display: flex; flex-direction: column; justify-content: space-between; align-items: center; gap: var(--s6);
  }
  .brand { margin-top: 18vh; display: flex; flex-direction: column; align-items: center; gap: var(--s4); text-align: center; }
  .mark {
    width: 96px; height: 96px; border-radius: var(--r-full); display: grid; place-items: center;
    background: var(--surface); border: 1px solid var(--hairline); box-shadow: var(--shadow-1); color: var(--ink);
  }
  h1 { font-size: var(--t-large); font-weight: 700; line-height: 1.12; letter-spacing: -0.02em; }
  .actions { width: 100%; max-width: var(--content-max); display: flex; flex-direction: column; gap: var(--s3); padding-bottom: var(--s6); }
  .msg { color: var(--ink); text-align: center; font-weight: 600; }
</style>
