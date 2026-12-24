<script lang="ts">
  // Glass rules and profile thicknesses (SPEC §4.11, TASKS M12), edited on the phone.
  // Every change goes through config.update, which validates it before saving.
  import { it } from '../lib/i18n/it';
  import { config } from '../lib/config/config.svelte';
  import type { GlassProfile } from '../lib/config/types';
  import { router } from '../lib/router.svelte';
  import BigButton from '../ui/BigButton.svelte';
  import Card from '../ui/Card.svelte';
  import Field from '../ui/Field.svelte';
  import NumberField from '../ui/NumberField.svelte';
  import Row from '../ui/Row.svelte';
  import Sheet from '../ui/Sheet.svelte';
  import { snack } from '../ui/snack.svelte';
  import Toggle from '../ui/Toggle.svelte';
  import TopBar from '../ui/TopBar.svelte';

  const g = $derived(config.value.glassCalc);
  let errors = $state<string[]>([]);

  async function set(path: string, value: unknown) {
    errors = await config.update(path, value);
    if (!errors.length) snack.show(it.settings.saved);
  }
  const mm = (text: string): number | null => (/^\d{1,3}$/.test(text.trim()) ? Number(text.trim()) : null);

  // Rules: typed as text, saved when the value is a whole number of millimetres.
  let battuta = $state(String(config.value.glassCalc.battutaMm));
  let centro = $state(String(config.value.glassCalc.ariaCentraleMm));
  let aria = $state(String(config.value.glassCalc.ariaVetroMm));
  function saveRules() {
    const b = mm(battuta);
    const c = mm(centro);
    const a = mm(aria);
    if (b === null || c === null || a === null) return void (errors = [it.vetriProfili.badMm]);
    void config.update('glassCalc.battutaMm', b)
      .then(() => config.update('glassCalc.ariaCentraleMm', c))
      .then(() => set('glassCalc.ariaVetroMm', a));
  }

  // Profile sheet
  let open = $state(false);
  let editId = $state<string | null>(null);
  let nome = $state('');
  let f = $state({ tl: '', ts: '', tb: '', al: '', as: '', ab: '' });
  function edit(p?: GlassProfile) {
    editId = p?.id ?? null;
    nome = p?.nome ?? '';
    f = {
      tl: p ? String(p.telaio.latoMm) : '', ts: p ? String(p.telaio.sopraMm) : '', tb: p ? String(p.telaio.sottoMm) : '',
      al: p ? String(p.anta.latoMm) : '', as: p ? String(p.anta.sopraMm) : '', ab: p ? String(p.anta.sottoMm) : '',
    };
    errors = [];
    open = true;
  }
  async function saveProfile() {
    const v = [f.tl, f.ts, f.tb, f.al, f.as, f.ab].map(mm);
    if (!nome.trim()) return void (errors = [it.vetriProfili.needName]);
    if (v.some((x) => x === null)) return void (errors = [it.vetriProfili.badMm]);
    const [tl, ts, tb, al, as, ab] = v as number[];
    const profilo: GlassProfile = {
      id: editId ?? `p${Date.now().toString(36)}`,
      nome: nome.trim(),
      telaio: { latoMm: tl!, sopraMm: ts!, sottoMm: tb! },
      anta: { latoMm: al!, sopraMm: as!, sottoMm: ab! },
    };
    const list = editId ? g.profili.map((p) => (p.id === editId ? profilo : p)) : [...g.profili, profilo];
    errors = await config.update('glassCalc.profili', list);
    if (!errors.length) {
      snack.show(it.settings.saved);
      open = false;
    }
  }
  async function removeProfile() {
    if (!editId || g.profili.length < 2) return;
    errors = await config.update('glassCalc.profili', g.profili.filter((p) => p.id !== editId));
    if (!errors.length) open = false;
  }
</script>

<TopBar title={it.vetriProfili.title} onback={() => router.back() || router.replace('/impostazioni')} />
<div class="scroll">
  <div class="page">
    <section class="section">
      <h2>{it.vetriProfili.rules}</h2>
      <Card>
        <NumberField label={it.vetriProfili.battuta} bind:value={battuta} unit={it.misure.unit} />
        <NumberField label={it.vetriProfili.centro} bind:value={centro} unit={it.misure.unit} />
        <NumberField label={it.vetriProfili.aria} bind:value={aria} unit={it.misure.unit} />
        <Toggle label={it.vetriProfili.perLato} checked={g.ariaVetroPerLato} onchange={(v) => void set('glassCalc.ariaVetroPerLato', v)} />
        <Toggle label={it.vetriProfili.dividi} checked={g.dividiPerAnte} onchange={(v) => void set('glassCalc.dividiPerAnte', v)} />
        <BigButton variant="secondary" icon="check" onclick={saveRules}>{it.vetriProfili.saveRules}</BigButton>
      </Card>
    </section>

    <section class="section">
      <h2>{it.vetriProfili.profiles}</h2>
      <Card flush>
        {#each g.profili as p (p.id)}
          <Row
            title={p.nome}
            subtitle={it.vetriProfili.summary(p.telaio.latoMm, p.telaio.sopraMm, p.telaio.sottoMm, p.anta.latoMm)}
            icon={p.daVerificare ? 'triangle-exclamation-point' : 'ruler'}
            tone={p.daVerificare ? 'amber' : 'blue'}
            onclick={() => edit(p)}
            chevron
          />
        {/each}
      </Card>
      <BigButton variant="secondary" icon="plus" onclick={() => edit()}>{it.vetriProfili.add}</BigButton>
    </section>
    {#each errors as e (e)}<p class="err" role="alert">{e}</p>{/each}
  </div>
</div>

<Sheet {open} onclose={() => (open = false)} title={it.vetriProfili.profile}>
  <div class="form">
    <h2>{editId ? it.vetriProfili.editProfile : it.vetriProfili.add}</h2>
    <Field label={it.vetriProfili.name} bind:value={nome} />
    <p class="label">{it.vetriProfili.frame}</p>
    <div class="three">
      <NumberField label={it.vetriProfili.side} bind:value={f.tl} unit={it.misure.unit} />
      <NumberField label={it.vetriProfili.top} bind:value={f.ts} unit={it.misure.unit} />
      <NumberField label={it.vetriProfili.bottom} bind:value={f.tb} unit={it.misure.unit} />
    </div>
    <p class="label">{it.vetriProfili.sash}</p>
    <div class="three">
      <NumberField label={it.vetriProfili.side} bind:value={f.al} unit={it.misure.unit} />
      <NumberField label={it.vetriProfili.top} bind:value={f.as} unit={it.misure.unit} />
      <NumberField label={it.vetriProfili.bottom} bind:value={f.ab} unit={it.misure.unit} />
    </div>
    {#each errors as e (e)}<p class="err" role="alert">{e}</p>{/each}
    <BigButton icon="check" onclick={() => void saveProfile()}>{it.common.save}</BigButton>
    {#if editId && g.profili.length > 1}<BigButton variant="text" icon="trash" onclick={() => void removeProfile()}>{it.vetriProfili.remove}</BigButton>{/if}
  </div>
</Sheet>

<style>
  .form { display: flex; flex-direction: column; gap: var(--s3); padding-bottom: var(--s4); }
  .three { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--s2); }
  .label { font-size: var(--t-small); color: var(--ink-2); font-weight: 700; margin-bottom: calc(var(--s2) * -1); }
  .err { color: var(--danger); font-weight: 600; padding-inline: var(--s1); }
</style>
