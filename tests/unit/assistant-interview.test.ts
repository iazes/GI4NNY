// Phrases from the interview with the father (2026-12-19): glass sizes, money, things to bring.
import { describe, expect, it } from 'vitest';
import { apply } from '../../src/lib/assistant/actions';
import { respond, savedText, type Reply } from '../../src/lib/assistant/bot';
import { makeContext } from '../../src/lib/assistant/context';
import { defaults } from '../../src/lib/config/defaults';
import { profileById } from '../../src/lib/config/load';
import { buildDemoData } from '../../src/lib/demo/demo';
import type { Dati } from '../../src/lib/store/models';

const NOW = new Date(2026, 11, 14, 10, 0);
const dati = buildDemoData(new Date(2026, 11, 14));
const ctx = (d: Dati = dati) => makeContext(defaults, profileById(defaults.profile), d, NOW);
const ask = (text: string, d?: Dati): Reply => respond(text, ctx(d)).reply;
const field = (r: Reply, label: string) => r.confirm?.fields.find((f) => f.label === label)?.value;

describe('glass sizes', () => {
  it('two sashes: answers at once with the glass and the steps', () => {
    const r = ask('Calcola i vetri per finestra 120 per 145, due ante');
    expect(r.intent).toBe('vetri');
    expect(r.confirm).toBeUndefined();
    // example profile: frame 50/50/30, sash 60 → see tests/unit/vetri.test.ts
    expect(r.text).toBe('Ogni vetro viene 422 per 1.252. Ogni anta 552 per 1.382. Attenzione: gli spessori del profilo sono di esempio, vanno controllati nelle impostazioni.');
    expect(r.items?.[0]?.text).toBe('Per il vetraio: 2 × 422 × 1.252 mm');
    expect(r.items?.[1]).toEqual({ text: 'Misura interna del telaio', detail: '1.200 − 50 − 50 = 1.100 mm' });
    expect(r.open?.route).toBe('/vetri?l=1200&h=1450&ante=2&p=esempio');
  });

  it('other ways to say it', () => {
    expect(ask('sviluppo vetri 1200 per 1450 anta singola').text).toMatch(/^Il vetro viene 982 per 1.252\./);
    expect(ask('quanto viene il vetro di una finestra uno e venti per uno e quarantacinque a due ante').intent).toBe('vetri');
    expect(ask('calcola i vetri').text).toBe('Dimmi le misure del telaio, per esempio: vetri per finestra 120 per 145, due ante.');
    expect(ask('calcola i vetri 30 per 30 due ante').text).toBe('Con queste misure il vetro non ci sta. Controlla le misure o il profilo.');
  });
});

describe('expenses', () => {
  it('ho pagato 85 euro di gasolio', () => {
    const r = ask('ho pagato 85 euro di gasolio');
    expect(r.intent).toBe('spesa');
    expect(r.text).toBe('Segno questa spesa?');
    expect(field(r, 'Importo')).toBe('€ 85,00');
    expect(field(r, 'Voce')).toBe('Carburante');
    expect(field(r, 'Cosa')).toBe('Gasolio');
    expect(r.confirm?.draft).toMatchObject({ type: 'movimento', tipo: 'uscita', importoCents: 8500, voce: 'Carburante', data: '2026-12-14T10:00:00' });
  });

  it('decimals, method, day and job', () => {
    const r = ask('ieri ho speso 42,50 euro di viti e silicone in contanti per il lavoro Gallo');
    expect(r.confirm?.draft).toMatchObject({ importoCents: 4250, voce: 'Ferramenta', metodo: 'Contanti', clienteId: 'c07', lavoroId: 'l03' });
    expect(field(r, 'Giorno')).toBe('Ieri');
    expect(field(r, 'Cosa')).toBe('Viti e silicone');
  });

  it('a purchase with only the DDT waits for the invoice', () => {
    const r = ask('ho preso i pannelli da Profili Emilia con il ddt 7731');
    expect(r.text).toBe('Segno l’acquisto? L’importo lo metti quando arriva la fattura.');
    expect(r.confirm?.draft).toMatchObject({
      tipo: 'uscita', importoCents: undefined, voce: 'Materiali', fornitore: 'Profili Emilia',
      documento: { tipo: 'ddt', numero: '7731' }, inAttesaFattura: true, descrizione: 'Pannelli',
    });
    expect(field(r, 'Importo')).toBe('da mettere quando arriva la fattura');
  });

  it('asks the amount instead of guessing', () => {
    expect(ask('ho pagato il gasolio').text).toBe('Quanto? Dimmi la cifra, per esempio 85 euro.');
  });

  it('nothing is written before Conferma; after it the total changes', () => {
    const r = ask('ho fatto gasolio 70 euro');
    expect(dati.movimenti.some((m) => m.importoCents === 7000)).toBe(false);
    const out = apply(r.confirm!.draft, dati, NOW);
    expect(out.dati.movimenti.find((m) => m.importoCents === 7000)).toMatchObject({ voce: 'Carburante', tipo: 'uscita' });
    expect(savedText(r.confirm!.draft, NOW)).toBe('Fatto, spesa segnata.');
    expect(ask('quanto ho speso oggi', out.dati).text).toBe('Oggi hai incassato 1.850 euro e speso 155 euro. Restano 1.695 euro.');
  });
});

describe('income and invoices', () => {
  it('Gallo mi ha dato 1.200 euro di acconto con bonifico', () => {
    const r = ask('Gallo mi ha dato 1.200 euro di acconto con bonifico');
    expect(r.intent).toBe('incasso');
    expect(r.confirm?.draft).toMatchObject({ tipo: 'entrata', importoCents: 120000, voce: 'Acconti', clienteId: 'c07', lavoroId: 'l03', metodo: 'Bonifico' });
    expect(field(r, 'Cliente')).toBe('Elena Gallo');
  });

  it('mi ha pagato Rossi milleduecento', () => {
    const r = ask('mi ha pagato Rossi milleduecento');
    expect(r.confirm?.draft).toMatchObject({ importoCents: 120000, voce: 'Lavori', clienteId: 'c01' });
  });

  it('the invoice of a DDT purchase fills in its amount', () => {
    const r = ask('è arrivata la fattura di Profili Emilia, 340 euro, numero 2027');
    expect(r.intent).toBe('fatturaArrivata');
    expect(r.confirm?.draft).toMatchObject({ type: 'fattura', movimentoId: 'm04', importoCents: 34000 });
    const out = apply(r.confirm!.draft, dati, NOW);
    expect(out.dati.movimenti.find((m) => m.id === 'm04')).toMatchObject({ importoCents: 34000, inAttesaFattura: false, documento: { tipo: 'fattura' } });
    expect(ask('fatture da arrivare', out.dati).text).toBe('Nessuna spesa aspetta la fattura.');
  });

  it('no pending purchase: says so', () => {
    expect(ask('fattura di Cristal Sud 200 euro').text).toMatch(/^Non ho acquisti di Cristal Sud che aspettano la fattura\./);
  });
});

describe('totals', () => {
  it('this month, this week, pending invoices', () => {
    expect(ask('quanto ho speso questo mese').text).toBe('Questo mese hai incassato 3.050 euro e speso 492 euro. Restano 2.558 euro. Una spesa aspetta ancora la fattura.');
    expect(ask('come sto messo questa settimana').text).toMatch(/^Questa settimana hai incassato 1.850 euro/);
    const w = ask('cosa aspetta la fattura');
    expect(w.text).toBe('Una spesa aspetta la fattura: Pannelli da Profili Emilia, DDT 7731, sabato 12.');
    expect(w.open?.route).toBe('/conti');
  });
});

describe('things to bring', () => {
  it('cosa devo portare da Gallo', () => {
    const r = ask('cosa devo portare da Gallo');
    expect(r.intent).toBe('daPortare');
    expect(r.text).toBe('Per Finestre Gallo porta: piede di porco, silicone trasparente.');
  });

  it('cosa devo portare domani (the job with posa tomorrow)', () => {
    expect(ask('cosa devo portare domani').text).toBe('Per Finestre Gallo porta: piede di porco, silicone trasparente.');
  });

  it('adds a thing to bring, both word orders', () => {
    const a = ask('da Esposito porta il trapano a batteria');
    expect(a.confirm?.draft).toEqual({ type: 'daPortare', lavoroId: 'l02', lavoroTitolo: 'Portone Esposito', testo: 'Trapano a batteria' });
    const b = ask('ricordati di portare il piede di porco da Fontana');
    expect(b.confirm?.draft).toMatchObject({ lavoroId: 'l04', testo: 'Piede di porco' });
    const out = apply(b.confirm!.draft, dati, NOW);
    expect(out.dati.lavori.find((l) => l.id === 'l04')?.daPortare?.[0]).toMatchObject({ testo: 'Piede di porco', fatto: false });
    expect(savedText(b.confirm!.draft, NOW)).toBe('Fatto, Piede di porco è tra le cose da portare per Finestre Fontana.');
  });

  it('needs a client with an open job', () => {
    expect(ask('porta il silicone').text).toBe('Da quale cliente? Dimmi per esempio: da Gallo porta il piede di porco.');
  });
});

describe('older phrases still work', () => {
  it('measures, navigation, reminders', () => {
    expect(ask('aggiungi misura finestra 120 per 145 al cliente Rossi').intent).toBe('misura');
    expect(ask('portami da Esposito').intent).toBe('naviga');
    expect(ask('ricordami di chiamare il vetraio domani alle 9').intent).toBe('promemoria');
  });
});
