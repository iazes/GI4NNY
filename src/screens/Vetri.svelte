<script lang="ts">
  // Glass sizes from the frame size (SPEC §4.11). The calculation is in src/lib/calc/vetri.ts;
  // this screen shows the result big and every step, so a wrong rule is easy to spot.
  import { it } from '../lib/i18n/it';
  import { calcolaVetri } from '../lib/calc/vetri';
  import { config } from '../lib/config/config.svelte';
  import { formatSize, group, parseLengthMm } from '../lib/format/measure';
  import { router } from '../lib/router.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Icon from '../ui/Icon.svelte';
  import NumberField from '../ui/NumberField.svelte';
  import Segmented from '../ui/Segmented.svelte';
  import { snack } from '../ui/snack.svelte';
  import TopBar from '../ui/TopBar.svelte';

  const q = router.route.query;
  const rules = $derived(config.value.glassCalc);
  let width = $state(q.get('l') ?? '');
  let height = $state(q.get('h') ?? '');
  let ante = $state(q.get('ante') ?? '2');
  let profiloId = $state(q.get('p') ?? '');

  /** A bare number under 400 is centimetres, like the assistant reads it (DECISIONS D23). */
  function toMm(text: string): number | null {
    const v = parseLengthMm(text);
    if (v === null) return null;
    return /[a-z]/i.test(text) || v >= 400 ? v : v * 10;
  }
  const w = $derived(toMm(width));
  const h = $derived(toMm(height));
  const profilo = $derived(rules.profili.find((p) => p.id === profiloId) ?? rules.profili[0]!);
  const result = $derived(w && h ? calcolaVetri({ larghezzaMm: w, altezzaMm: h, ante: Number(ante), profilo }, rules) : null);
  const ok = $derived(result && !('error' in result) ? result : null);

  async function copy() {
    if (!ok) return;
    const text = it.vetri.order(ok.ante, formatSize(ok.vetro.larghezzaMm, ok.vetro.altezzaMm), profilo.nome);
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      /* the text is on screen anyway */
    }
    snack.show(it.vetri.copied);
  }
</script>

<TopBar title={it.vetri.title} eyebrow={it.vetri.eyebrow} onback={() => router.back() || router.replace('/oggi')} />
<div class="scroll">
  <div class="page">
    <section class="section">
      <h2>{it.vetri.frame}</h2>
      <Card>
        <div class="pair">
          <NumberField label={it.misure.width} bind:value={width} />
          <span class="x" aria-hidden="true">×</span>
          <NumberField label={it.misure.height} bind:value={height} />
        </div>
        {#if w && h}<p class="echo num">{formatSize(w, h)}</p>{:else}<p class="hint">{it.vetri.unitHint}</p>{/if}
        <p class="label">{it.vetri.sashes}</p>
        <Segmented
          label={it.vetri.sashes}
          options={['1', '2', '3', '4'].map((v) => ({ value: v, label: v }))}
          value={ante}
          onchange={(v) => (ante = v)}
        />
        {#if rules.profili.length > 1}
          <p class="label">{it.vetri.profile}</p>
          <Segmented
            label={it.vetri.profile}
            options={rules.profili.map((p) => ({ value: p.id, label: p.nome }))}
            value={profilo.id}
            onchange={(v) => (profiloId = v)}
          />
        {/if}
      </Card>
    </section>

    {#if profilo.daVerificare}
      <div class="warn" role="note">
        <Icon name="triangle-exclamation-point" size={24} />
        <div>
          <p class="warn-title">{it.vetri.checkTitle}</p>
          <p>{it.vetri.checkBody}</p>
          <a class="warn-link" href="#/profili-vetri">{it.vetri.checkAction}</a>
        </div>
      </div>
    {/if}

    {#if !w || !h}
      <EmptyState icon="calculator" title={it.vetri.emptyTitle} body={it.vetri.emptyBody} />
    {:else if result && 'error' in result}
      <p class="err" role="alert">{it.vetri.errors[result.error]}</p>
    {:else if ok}
      <section class="result" aria-live="polite">
        <div class="tile main">
          <span class="tile-label">{ok.ante > 1 ? it.vetri.glassEach : it.vetri.glass}</span>
          <span class="big num">{group(ok.vetro.larghezzaMm)} × {group(ok.vetro.altezzaMm)}</span>
          <span class="tile-sub">{it.vetri.pieces(ok.ante)}</span>
        </div>
        <div class="tiles">
          <div class="tile">
            <span class="tile-label">{ok.ante > 1 ? it.vetri.sashEach : it.vetri.sash}</span>
            <span class="mid num">{group(ok.anta.larghezzaMm)} × {group(ok.anta.altezzaMm)}</span>
          </div>
          <div class="tile">
            <span class="tile-label">{it.vetri.inner}</span>
            <span class="mid num">{group(ok.interno.larghezzaMm)} × {group(ok.interno.altezzaMm)}</span>
          </div>
        </div>
      </section>

      <BigButton icon="copy" onclick={copy}>{it.vetri.copy}</BigButton>

      {#each [{ title: it.vetri.howWidth, steps: ok.passiLarghezza }, { title: it.vetri.howHeight, steps: ok.passiAltezza }] as block (block.title)}
        <section class="section">
          <h2>{block.title}</h2>
          <Card>
            <ol class="steps">
              {#each block.steps as s (s.label)}
                <li>
                  <span class="step-label">{s.label}</span>
                  <span class="step-formula num">{s.formula} = <strong>{group(s.mm)}</strong></span>
                </li>
              {/each}
            </ol>
          </Card>
        </section>
      {/each}
    {/if}
  </div>
</div>

<style>
  .pair { display: grid; grid-template-columns: 1fr auto 1fr; align-items: end; gap: var(--s2); }
  .x { font-size: var(--t-display); padding-bottom: var(--s3); color: var(--ink-2); }
  .echo { font-size: var(--t-title); font-weight: 700; margin-top: var(--s2); }
  .hint { font-size: var(--t-small); color: var(--ink-2); margin-top: var(--s2); padding-inline: var(--s1); }
  .label { font-size: var(--t-small); color: var(--ink-2); font-weight: 600; margin-top: var(--s3); padding-inline: var(--s1); }
  .warn {
    display: flex; gap: var(--s3); align-items: flex-start;
    padding: var(--s4); border-radius: var(--r-lg);
    background: var(--tint-amber); color: var(--ink);
  }
  .warn-title { font-weight: 700; }
  .warn-link { display: inline-flex; align-items: center; min-height: var(--tap); font-weight: 700; color: var(--ink); text-underline-offset: 4px; }
  .err { color: var(--danger); font-weight: 600; padding: var(--s3) var(--s1); }
  .result { display: flex; flex-direction: column; gap: var(--s3); }
  .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s3); }
  .tile {
    display: flex; flex-direction: column; gap: var(--s1);
    padding: var(--s4); border-radius: var(--r-lg);
    background: var(--surface); border: 1px solid var(--hairline); box-shadow: var(--shadow-1);
    min-width: 0;
  }
  .tile.main { background: var(--tint-peach); border-color: transparent; }
  .tile-label { font-size: var(--t-small); font-weight: 700; color: var(--ink-2); }
  .big { font-size: var(--t-hero); font-weight: 500; line-height: 1; letter-spacing: -0.03em; overflow-wrap: anywhere; }
  .mid { font-size: var(--t-title); font-weight: 600; overflow-wrap: anywhere; }
  .tile-sub { font-size: var(--t-small); color: var(--ink-2); }
  .steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--s3); }
  .steps li { display: flex; flex-direction: column; gap: 2px; }
  .step-label { font-weight: 600; }
  .step-formula { color: var(--ink-2); }
  .step-formula strong { color: var(--ink); }
</style>
