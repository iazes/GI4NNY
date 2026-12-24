<script lang="ts">
  import { tick } from 'svelte';
  import { it } from '../lib/i18n/it';
  import { assistantUi } from '../lib/assistant-ui.svelte';
  import { examples, say } from '../lib/assistant/phrases.it';
  import { config } from '../lib/config/config.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Chip from '../ui/Chip.svelte';
  import ConfirmCard from '../ui/ConfirmCard.svelte';
  import Field from '../ui/Field.svelte';
  import Icon from '../ui/Icon.svelte';
  import IconButton from '../ui/IconButton.svelte';
  import MicButton from '../ui/MicButton.svelte';
  import Sheet from '../ui/Sheet.svelte';

  const name = $derived(config.value.assistant.spokenName || config.value.assistant.displayName);
  const user = $derived(config.value.user.callMe || config.value.user.name);
  let list: HTMLElement | undefined = $state();
  let input: HTMLInputElement | undefined = $state();

  // New message: keep the latest one in view.
  $effect(() => {
    void assistantUi.turns.length;
    void tick().then(() => list?.scrollTo({ top: list.scrollHeight }));
  });
  // "Correggi" or no microphone: the text field takes focus.
  $effect(() => {
    if (assistantUi.focusInput) void tick().then(() => input?.focus());
  });

  const openExternal = (href: string) => (location.href = href);
</script>

<Sheet open={assistantUi.open} onclose={() => assistantUi.close()} title={it.assistant.title} tall>
  <div class="assistant">
    <header class="head">
      <span class="avatar" aria-hidden="true"><Icon name="audio-lines" size={24} /></span>
      <div class="who">
        <h2>{name}</h2>
        <p class="muted small">{assistantUi.mic === 'listening' ? it.assistant.statusListening : it.assistant.offline}</p>
      </div>
      <IconButton icon="x" label={it.common.close} onclick={() => assistantUi.close()} />
    </header>

    <div class="talk" bind:this={list} aria-live="polite" aria-label={it.assistant.conversation} role="log">
      {#if !assistantUi.turns.length}
        <div class="bubble bot">
          <p class="lead">{say.hello(user)}</p>
          <p class="muted">{say.helloHint}</p>
        </div>
        <div class="chips" aria-label={it.assistant.suggestions}>
          {#each examples.start as ex (ex)}
            <Chip onclick={() => void assistantUi.send(ex)}>{ex}</Chip>
          {/each}
        </div>
      {/if}

      {#each assistantUi.turns as t (t.id)}
        {#if t.from === 'me'}
          <div class="bubble me"><span class="sr-only">{it.assistant.you}: </span>{t.text}</div>
        {:else}
          {@const r = t.reply}
          <div class="bubble bot" class:unsure={!r.understood}>
            <p class="lead">{r.text}</p>
            {#if r.items?.length}
              <ul class="items">
                {#each r.items as item, i (i)}
                  <li>
                    <button class="item" class:late={item.late} onclick={() => item.route && assistantUi.go(item.route)} disabled={!item.route}>
                      <span class="it-text">{item.text}</span>
                      {#if item.detail}<span class="it-detail">{item.detail}</span>{/if}
                    </button>
                  </li>
                {/each}
              </ul>
            {/if}
            {#if r.external}
              <BigButton icon={r.external.kind === 'call' ? 'phone' : 'navigation'} onclick={() => openExternal(r.external!.href)}>{r.external.label}</BigButton>
            {/if}
            {#if r.open}
              <BigButton variant="tonal" icon="chevron-right" onclick={() => assistantUi.go(r.open!.route)}>{r.open.label}</BigButton>
            {/if}
          </div>
          {#if r.confirm}
            {#if t.state === 'open'}
              <ConfirmCard
                fields={r.confirm.fields}
                onconfirm={() => assistantUi.confirm(t.id)}
                oncorrect={() => assistantUi.correct(t.id)}
                oncancel={() => assistantUi.cancel(t.id)}
              />
            {:else}
              <p class="outcome" class:ok={t.state === 'confirmed'}>
                <Icon name={t.state === 'confirmed' ? 'circle-check' : 'circle-x'} size={22} />
                <span>{t.said}</span>
              </p>
            {/if}
          {/if}
          {#if r.suggestions?.length}
            <div class="chips">
              {#each r.suggestions as ex (ex)}
                <Chip onclick={() => void assistantUi.send(ex)}>{ex}</Chip>
              {/each}
            </div>
          {/if}
        {/if}
      {/each}

      {#if assistantUi.rationale}
        <div class="why" role="dialog" aria-labelledby="why-title">
          <p id="why-title" class="lead"><Icon name="mic" size={22} /> {it.mic.whyTitle}</p>
          <p>{it.mic.whyBody}</p>
          <BigButton icon="mic" onclick={() => void assistantUi.allowMic()}>{it.mic.whyOk}</BigButton>
          <BigButton variant="text" icon="keyboard" onclick={() => assistantUi.useKeyboard()}>{it.mic.whyKeyboard}</BigButton>
        </div>
      {/if}

      {#if assistantUi.mic === 'listening'}
        <p class="live">{assistantUi.transcript || it.mic.listening}</p>
      {/if}
    </div>

    <div class="compose">
      <div class="field">
        <Field
          label={it.mic.keyboard}
          hideLabel
          placeholder={it.mic.typePlaceholder}
          enterkeyhint="send"
          bind:value={assistantUi.input}
          bind:input
          onenter={() => void assistantUi.send()}
        />
      </div>
      {#if assistantUi.input.trim()}
        <IconButton icon="send" label={it.mic.send} variant="ink" onclick={() => void assistantUi.send()} />
      {:else}
        <MicButton size="inline" state={assistantUi.mic} onclick={() => void assistantUi.listen()} />
      {/if}
    </div>
  </div>
</Sheet>

<style>
  .why {
    display: flex; flex-direction: column; gap: var(--s3);
    padding: var(--s4); border-radius: var(--r-lg); background: var(--surface); border: 1px solid var(--hairline);
  }
  .why .lead { display: flex; align-items: center; gap: var(--s2); }
  .assistant { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: var(--s3); }
  .head { flex: none; display: flex; align-items: center; gap: var(--s3); }
  .avatar {
    width: 48px; height: 48px; border-radius: var(--r-full); display: grid; place-items: center;
    background: var(--accent); color: var(--on-accent);
  }
  .who { flex: 1; min-width: 0; }
  h2 { font-size: var(--t-title); font-weight: 700; line-height: 1.15; }

  .talk {
    flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
    display: flex; flex-direction: column; gap: var(--s3);
    padding: var(--s2) 0;
  }
  .bubble { max-width: 92%; padding: var(--s3) var(--s4); border-radius: 22px; display: flex; flex-direction: column; gap: var(--s3); }
  .bot { align-self: flex-start; background: var(--surface); border: 1px solid var(--hairline); border-bottom-left-radius: 8px; box-shadow: var(--shadow-1); }
  .me { align-self: flex-end; background: var(--ink); color: var(--on-ink); border-bottom-right-radius: 8px; overflow-wrap: anywhere; }
  .unsure { background: var(--surface); }
  .lead { font-size: var(--t-body); font-weight: 500; }

  .items { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
  .items li + li { border-top: 1px solid var(--hairline); }
  .item {
    width: 100%; min-height: var(--tap); padding: var(--s2) 0; text-align: left;
    display: flex; flex-direction: column; justify-content: center; gap: 2px;
  }
  .item:disabled { cursor: default; }
  .it-text { font-weight: 600; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  .it-detail { font-size: var(--t-small); color: var(--ink-2); overflow-wrap: anywhere; }
  .late .it-detail { color: var(--danger); font-weight: 600; }

  .chips { display: flex; flex-wrap: wrap; gap: var(--s2); }
  .outcome { display: flex; align-items: center; gap: var(--s2); font-weight: 600; color: var(--ink-2); padding-inline: var(--s2); }
  .outcome.ok :global(svg) { color: var(--ok); }
  .live { font-size: var(--t-display); font-weight: 600; line-height: 1.15; overflow-wrap: anywhere; align-self: flex-end; text-align: right; }

  .compose { flex: none; display: flex; align-items: center; gap: var(--s2); }
  .field { flex: 1; min-width: 0; }
  .compose :global(input) { border-radius: var(--r-full); min-height: var(--tap-primary); padding-inline: var(--s5); }
</style>
