import { describe, expect, it } from 'vitest';
import { apply } from '../../src/lib/assistant/actions';
import { formatPhone, respond, savedText, toMm, type Reply, type Session } from '../../src/lib/assistant/bot';
import { makeContext } from '../../src/lib/assistant/context';
import { examples } from '../../src/lib/assistant/phrases.it';
import { buildVocabulary } from '../../src/lib/assistant/vocabulary';
import { defaults } from '../../src/lib/config/defaults';
import { buildConfig, profileById } from '../../src/lib/config/load';
import { buildDemoData } from '../../src/lib/demo/demo';
import type { Dati } from '../../src/lib/store/models';

// Monday 14 December 2026, 10:00, the anchor day of the demo data.
const NOW = new Date(2026, 11, 14, 10, 0);
const dati = buildDemoData(new Date(2026, 11, 14));
const ctx = (d: Dati = dati, cfg = defaults) => makeContext(cfg, profileById(cfg.profile), d, NOW);
const ask = (text: string, d?: Dati, session?: Session): Reply => respond(text, ctx(d), session).reply;
const field = (r: Reply, label: string) => r.confirm?.fields.find((f) => f.label === label)?.value;

describe('reading answers at once, never a confirm card', () => {
  it('cosa ho oggi', () => {
    const r = ask('Cosa ho oggi?');
    expect(r.intent).toBe('agenda');
    expect(r.confirm).toBeUndefined();
    expect(r.text).toBe('Oggi hai 2 cose. La prima: alle 9:30 sopralluogo finestre da Mario Rossi. E ci sono 2 cose da fare.');
    expect(r.items?.map((i) => i.text)).toEqual([
      '09:30 Sopralluogo finestre', '15:00 Consegna preventivo veranda', 'Chiamare il fornitore dei vetri', 'Ordinare maniglie per Bianchi',
    ]);
    expect(r.items?.[2]?.late).toBe(true);
    expect(r.open?.route).toBe('/agenda');
  });

  it('cosa ho domani / giovedì / dopodomani', () => {
    expect(ask('che ho domani').text).toBe('Domani hai una cosa: alle 8 posa finestre Gallo.');
    expect(ask('cosa devo fare giovedì').text).toBe('Giovedì 17 hai una cosa: alle 11 arrivo vetri Cristal Sud.');
    expect(ask('impegni dopodomani').text).toContain('alle 14:30 misure portone da Giuseppe Esposito');
    expect(ask('cosa ho sabato').text).toBe('Sabato 19 non hai niente in agenda.');
  });

  it('preventivi in attesa', () => {
    const r = ask('preventivi in attesa');
    expect(r.text).toBe('2 preventivi aspettano risposta. Il più vecchio è di Mario Rossi, da 9 giorni.');
    expect(r.items?.[0]?.route).toBe('/preventivi/p01');
    expect(ask('chi non mi ha risposto?').intent).toBe('preventiviInAttesa');
  });

  it('lavori pronti senza data', () => {
    const r = ask('lavori pronti senza data');
    expect(r.text).toBe('C’è un lavoro pronto senza data: persiane De Santis.');
    expect(r.items?.[0]?.route).toBe('/lavori/l05');
  });

  it("cosa c'è da sistemare", () => {
    const r = ask("Cosa c'è da sistemare?");
    expect(r.intent).toBe('daSistemare');
    expect(r.text).toMatch(/^Ci sono 2 cose da sistemare e \d+ certificat/);
    expect(r.open?.route).toBe('/da-sistemare');
  });

  it('certificazioni da chiedere', () => {
    const r = ask('quali certificati devo chiedere');
    expect(r.intent).toBe('certificazioni');
    expect(r.items?.[0]?.text).toBe('DDT 4821');
  });

  it('cerca / apri cliente, with dictation mistakes', () => {
    expect(ask('apri cliente Rossi').open?.route).toBe('/clienti/c01');
    expect(ask('cerca Esposto').open?.route).toBe('/clienti/c04'); // Esposito misheard
    expect(ask('trova la signora Bianchi').text).toBe('Lucia Bianchi, Corso Cavour 4, Maranello.');
    expect(ask('Gallo').open?.route).toBe('/clienti/c07'); // just a name
    expect(ask('cerca Verdi').text).toBe('Non trovo nessun cliente che si chiama Verdi.');
  });

  it('asks which one when two clients match, with ready-made chips', () => {
    const two = structuredClone(dati);
    two.clienti.push({ ...two.clienti[0]!, id: 'c99', nome: 'Anna Rossi', telefoni: ['333 0000000'] });
    const r = ask('chiama Rossi', two);
    expect(r.text).toBe('Ho trovato 2 clienti. Quale?');
    expect(r.suggestions).toEqual(['Chiama Mario Rossi', 'Chiama Anna Rossi']);
    expect(ask('chiama Anna Rossi', two).external?.href).toBe('tel:3330000000');
  });

  it('chiama X gives a call button, it does not dial', () => {
    const r = ask('chiama Mario Rossi');
    expect(r.text).toBe('Chiamo Mario Rossi al +39 333 1112233?');
    expect(r.external).toEqual({ kind: 'call', label: 'Chiama', href: 'tel:+393331112233' });
    expect(ask('telefona a Franco Neri').text).toBe('Franco Neri non ha un numero salvato.');
  });

  it('naviga verso X opens Maps on the address', () => {
    const r = ask('portami da Esposito');
    expect(r.text).toBe('Ti porto in Via Roma 77, Formigine. Tocca per aprire Maps.');
    expect(r.external?.href).toContain('Via%20Roma%2077');
    expect(ask('portami dal cliente delle tre').external?.href).toContain('Castelnovo');
    expect(ask('naviga verso via Garibaldi 3 Sassuolo').text).toContain('Via Garibaldi 3 Sassuolo');
  });

  it('aiuto lists what it can do with example chips', () => {
    const r = ask('cosa sai fare?');
    expect(r.text).toContain('Sono Gianny');
    expect(r.suggestions?.length).toBeGreaterThan(3);
  });
});

describe('writing always goes through a confirm card', () => {
  it('nuovo cliente Mario Rossi 3331234567', () => {
    const r = ask('nuovo cliente Mario Rossi 3331234567');
    expect(r.confirm?.draft).toEqual({ type: 'cliente', nome: 'Mario Rossi', telefono: '333 1234567', indirizzo: undefined });
    expect(field(r, 'Attenzione')).toBe('C’è già un cliente che si chiama Mario Rossi.');
    const b = ask('aggiungi il cliente signora anna de luca tre tre tre uno due tre quattro cinque sei sette via roma 5 sassuolo');
    expect(b.confirm?.draft).toEqual({ type: 'cliente', nome: 'Anna De Luca', telefono: '333 1234567', indirizzo: 'Via Roma 5 Sassuolo' });
  });

  it('ricordami di X domani alle 9', () => {
    const r = ask('ricordami di chiamare il vetraio domani alle 9');
    expect(r.confirm?.draft).toEqual({
      type: 'promemoria', testo: 'Chiamare il vetraio', inizio: '2026-12-15T09:00:00', tuttoIlGiorno: false, clienteId: undefined,
    });
    expect(field(r, 'Quando')).toBe('Domani alle 9');
    const russo = ask('Ricordami venerdì di richiamare la signora Bianchi per il preventivo');
    expect(russo.confirm?.draft).toMatchObject({ testo: 'Richiamare la signora Bianchi per il preventivo', inizio: '2026-12-18T00:00:00', tuttoIlGiorno: true, clienteId: 'c03' });
    expect(field(russo, 'Quando')).toBe('Venerdì 18, tutto il giorno');
  });

  it('fissa sopralluogo da X giovedì alle 9', () => {
    const r = ask('fissa un sopralluogo da Rossi giovedì alle 9');
    expect(r.confirm?.draft).toEqual({
      type: 'evento', tipo: 'sopralluogo', titolo: 'Sopralluogo da Mario Rossi', inizio: '2026-12-17T09:00:00',
      clienteId: 'c01', indirizzo: 'Via dei Glicini 12, Sassuolo',
    });
    expect(field(r, 'Quando')).toBe('Giovedì 17 alle 9');
  });

  it('the spec phrase: segna che domani alle nove vado da Esposito per le misure del portoncino', () => {
    const r = ask('Segna che domani alle nove vado da Esposito per le misure del portoncino.');
    expect(r.confirm?.draft).toMatchObject({ type: 'evento', tipo: 'sopralluogo', clienteId: 'c04', inizio: '2026-12-15T09:00:00' });
  });

  it('asks for the day when it is missing, then completes the card', () => {
    const first = respond('fissa la posa da Gallo', ctx());
    expect(first.reply.text).toBe('Per quando? Dimmi per esempio giovedì alle 9.');
    expect(first.reply.confirm).toBeUndefined();
    const second = respond('venerdì alle 8', ctx(), first.session);
    expect(second.reply.confirm?.draft).toMatchObject({ type: 'evento', tipo: 'posa', clienteId: 'c07', inizio: '2026-12-18T08:00:00' });
    expect(second.session.pending).toBeUndefined();
  });

  it('aggiungi misura finestra 120 per 145 al cliente X', () => {
    const r = ask('aggiungi misura finestra 120 per 145 al cliente Rossi');
    expect(r.confirm?.draft).toMatchObject({
      type: 'misura', clienteId: 'c01', schedaId: 's01', prodotto: 'finestra', quantita: 1, larghezzaMm: 1200, altezzaMm: 1450,
    });
    expect(field(r, 'Misure')).toBe('1.200 × 1.450 mm');
  });

  it('measures said in words, metres, quantities and plurals', () => {
    expect(ask('misure Rossi cucina: finestra due ante, larghezza milleduecento per millequattrocentocinquanta').confirm?.draft).toMatchObject({
      larghezzaMm: 1200, altezzaMm: 1450,
    });
    expect(ask('misura Rossi uno e venti per uno e quarantacinque').confirm?.draft).toMatchObject({ larghezzaMm: 1200, altezzaMm: 1450 });
    expect(ask('2 persiane 80 per 140 cm per Esposito').confirm?.draft).toMatchObject({
      prodotto: 'persiana', quantita: 2, larghezzaMm: 800, altezzaMm: 1400, clienteId: 'c04', schedaId: undefined,
    });
    expect(ask('finestra fissa 600 per 900 mm Gallo').confirm?.draft).toMatchObject({ larghezzaMm: 600, altezzaMm: 900, clienteId: 'c07' });
  });

  it('confirm writes, and only confirm writes', () => {
    const r = ask('nuovo cliente Paolo Ferri 3471112222');
    expect(dati.clienti.some((c) => c.nome === 'Paolo Ferri')).toBe(false);
    const out = apply(r.confirm!.draft, dati, NOW);
    const c = out.dati.clienti.find((x) => x.nome === 'Paolo Ferri');
    expect(c?.telefoni).toEqual(['347 1112222']);
    expect(out.route).toBe(`/clienti/${c!.id}`);
    expect(savedText(r.confirm!.draft, NOW)).toBe('Fatto, Paolo Ferri è tra i clienti.');
    // The original data is untouched: the store swaps in the new copy.
    expect(dati.clienti).toHaveLength(10);
  });

  it('a confirmed measure is added to the client sheet', () => {
    const r = ask('aggiungi misura finestra 120 per 145 al cliente Rossi');
    const out = apply(r.confirm!.draft, dati, NOW);
    expect(out.dati.schede.find((s) => s.id === 's01')?.righe).toHaveLength(4);
    expect(out.route).toBe('/misure/s01');
  });

  it('a confirmed reminder shows up in Oggi', () => {
    const r = ask('ricordami di comprare il silicone');
    const out = apply(r.confirm!.draft, dati, NOW);
    const e = out.dati.eventi.at(-1)!;
    expect(e).toMatchObject({ tipo: 'da_fare', titolo: 'Comprare il silicone', tuttoIlGiorno: true });
    expect(savedText(r.confirm!.draft, NOW)).toBe('Fatto, te lo ricordo oggi, tutto il giorno.');
  });
});

describe('anything else gets a friendly fallback, never an error', () => {
  it.each(['', 'boh', 'che tempo fa', '!!!', 'quanto costa il pane'])('"%s"', (s) => {
    const r = ask(s);
    expect(r.understood).toBe(false);
    expect(r.suggestions).toHaveLength(3);
  });
});

describe('every example chip is understood', () => {
  it.each([...examples.start, ...examples.help, ...examples.fallback])('%s', (s) => {
    expect(ask(s).understood).toBe(true);
  });
});

describe('vocabulary is configuration', () => {
  it('a phrase added by the user triggers the intent', () => {
    expect(ask('che si fa oggi').understood).toBe(false);
    const { config, validation } = buildConfig({ assistant: { vocabulary: { ...defaults.assistant.vocabulary, agenda: ['che si fa'] } } });
    expect(validation.ok).toBe(true);
    expect(respond('che si fa oggi', ctx(dati, config)).reply.intent).toBe('agenda');
  });

  it('the profile adds trade words and product aliases', () => {
    const v = buildVocabulary(defaults.assistant.vocabulary, profileById('infissi'));
    expect(v.products.find((p) => p.say === 'portone')?.product).toBe('portoncino');
    expect(v.intents.appuntamento).toContain('vado da');
  });

  it('a vocabulary entry that is not a list is refused in Italian', () => {
    const { validation } = buildConfig({ assistant: { vocabulary: { agenda: 'cosa ho' } } });
    expect(validation.errors).toContain('Il campo "assistant.vocabulary.agenda" deve essere una lista di frasi.');
  });
});

describe('helpers', () => {
  it('formats phone numbers the Italian way', () => {
    expect(formatPhone('3331234567')).toBe('333 1234567');
    expect(formatPhone('0536123456')).toBe('0536 123456');
    expect(formatPhone('393331234567')).toBe('+39 333 1234567');
  });
  it('reads bare numbers as cm under 400, mm above, metres with decimals', () => {
    expect(toMm(120, false, undefined, ['mm', 'cm'])).toBe(1200);
    expect(toMm(1450, false, undefined, ['mm', 'cm'])).toBe(1450);
    expect(toMm(1.2, true, undefined, ['mm', 'cm'])).toBe(1200);
    expect(toMm(78.5, true, undefined, ['mm', 'cm'])).toBe(785);
    expect(toMm(120, false, undefined, ['mm'])).toBe(120);
    expect(toMm(120, false, 1, ['mm', 'cm'])).toBe(120);
  });
});
