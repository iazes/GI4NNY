import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { quotePdf, type QuoteLabels } from '../../src/lib/pdf/pdf-quote';
import { buildDemoData } from '../../src/lib/demo/demo';

const d = buildDemoData(new Date(2026, 11, 14));
const labels: QuoteLabels = {
  title: (n) => `Preventivo ${n}`, date: 'Data', validUntil: 'Valido fino al', client: 'Cliente',
  cols: { desc: 'Descrizione', qty: 'Q.tà', price: 'Prezzo', amount: 'Importo' },
  labor: 'Manodopera', discount: 'Sconto', taxable: 'Imponibile', vat: (p) => `IVA ${p}`, total: 'Totale', page: (i, n) => `${i}/${n}`,
};

describe('quote PDF', () => {
  it('makes a one-page PDF for a short quote', async () => {
    const p = d.preventivi.find((x) => x.id === 'p01')!;
    const bytes = await quotePdf({ preventivo: p, cliente: d.clienti.find((c) => c.id === p.clienteId), business: { ragioneSociale: 'Infissi Prova' }, footerNote: 'Prezzi IVA esclusa − validità 30 giorni', dateText: '14/12/2026', labels });
    expect(bytes.length).toBeGreaterThan(1000);
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(1);
    expect(doc.getTitle()).toBe('Preventivo 2026/041');
  });

  it('30 rows take two pages', async () => {
    const p = d.preventivi.find((x) => x.id === 'p01')!;
    const voci = Array.from({ length: 30 }, (_, i) => ({ id: `v${i}`, descrizione: `Finestra taglio termico 1200 × 1450 mm, color legno, riga ${i + 1}`, quantita: 1, prezzoUnitarioCents: 69600 }));
    const bytes = await quotePdf({ preventivo: { ...p, voci }, business: {}, footerNote: '', dateText: '14/12/2026', labels });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
  });
});
