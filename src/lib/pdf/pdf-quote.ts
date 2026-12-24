// The quote as a PDF (SPEC §4.4 point 5). Loaded only when a PDF is made: `await import('../pdf/pdf-quote')`.
// Until Nicola's template exists (templates/preventivo/README.md) a clean built-in A4 layout is used:
// header with the business data, client, rows, totals, notes, page numbers. Helvetica (WinAnsi)
// covers Italian accents, € and ×; other characters are replaced, never dropped silently.
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { formatCents } from '../format/money';
import type { Cliente, Preventivo } from '../store/models';
import { totali } from '../store/queries';

export interface QuoteLabels {
  title: (n: string) => string;
  date: string;
  validUntil: string;
  client: string;
  cols: { desc: string; qty: string; price: string; amount: string };
  labor: string;
  discount: string;
  taxable: string;
  vat: (pct: string) => string;
  total: string;
  page: (i: number, n: number) => string;
}

export interface QuoteInput {
  preventivo: Preventivo;
  cliente?: Cliente;
  business: Record<string, string>;
  footerNote: string;
  dateText: string;
  validText?: string;
  labels: QuoteLabels;
}

const A4: [number, number] = [595.28, 841.89];
const M = 42; // margin
const INK = rgb(0.1, 0.1, 0.12);
const SOFT = rgb(0.42, 0.42, 0.46);
const LINE = rgb(0.85, 0.85, 0.88);

/** Characters Helvetica (WinAnsi) cannot draw become close ones. */
const clean = (s: string) =>
  s.replace(/[\u2212\u2013\u2014]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u00A0/g, ' ').replace(/[^\x20-\x7E\u00A0-\u00FF€×]/g, '?');

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const words = clean(text).split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) <= width) line = next;
    else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

export async function quotePdf(q: QuoteInput): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const L = q.labels;
  const p = q.preventivo;
  const t = totali(p);
  doc.setTitle(clean(L.title(p.numero)));
  doc.setCreator('GI4NNY');

  const pages: PDFPage[] = [];
  const text = (pg: PDFPage, s: string, x: number, y: number, size = 10, f = reg, color = INK) => pg.drawText(clean(s), { x, y, size, font: f, color });
  const right = (pg: PDFPage, s: string, xRight: number, y: number, size = 10, f = reg, color = INK) =>
    text(pg, s, xRight - f.widthOfTextAtSize(clean(s), size), y, size, f, color);

  // Columns
  const W = A4[0] - M * 2;
  const cQty = M + W * 0.62;
  const cPrice = M + W * 0.8;
  const cAmt = M + W;
  const descW = W * 0.58;

  function header(pg: PDFPage, first: boolean): number {
    let y = A4[1] - M;
    const b = q.business;
    text(pg, b.ragioneSociale || 'GI4NNY', M, y - 14, 16, bold);
    if (first) {
      const info = [b.indirizzo, [b.telefono, b.email].filter(Boolean).join('  ·  '), b.partitaIva ? `P.IVA ${b.partitaIva}` : ''].filter((x): x is string => !!x);
      info.forEach((s, i) => text(pg, s, M, y - 32 - i * 13, 9, reg, SOFT));
    }
    right(pg, L.title(p.numero), cAmt, y - 14, 13, bold);
    right(pg, `${L.date} ${q.dateText}`, cAmt, y - 32, 9, reg, SOFT);
    if (q.validText) right(pg, `${L.validUntil} ${q.validText}`, cAmt, y - 45, 9, reg, SOFT);
    y -= first ? 90 : 60;
    if (first && q.cliente) {
      text(pg, L.client, M, y, 9, bold, SOFT);
      text(pg, q.cliente.nome, M, y - 15, 12, bold);
      const lines = [q.cliente.indirizzi[0]?.testo, q.cliente.telefoni[0], q.cliente.codiceFiscaleOPIva].filter((x): x is string => !!x);
      lines.forEach((s, i) => text(pg, s, M, y - 30 - i * 13, 10, reg, SOFT));
      y -= 40 + lines.length * 13;
    }
    // table head
    text(pg, L.cols.desc, M, y, 9, bold, SOFT);
    right(pg, L.cols.qty, cQty, y, 9, bold, SOFT);
    right(pg, L.cols.price, cPrice, y, 9, bold, SOFT);
    right(pg, L.cols.amount, cAmt, y, 9, bold, SOFT);
    pg.drawLine({ start: { x: M, y: y - 6 }, end: { x: cAmt, y: y - 6 }, thickness: 0.8, color: LINE });
    return y - 22;
  }

  let page = doc.addPage(A4);
  pages.push(page);
  let y = header(page, true);
  const BOTTOM = M + 40;

  for (const v of p.voci) {
    const lines = wrap(v.descrizione, reg, 10, descW);
    const h = lines.length * 13 + 8;
    if (y - h < BOTTOM) {
      page = doc.addPage(A4);
      pages.push(page);
      y = header(page, false);
    }
    lines.forEach((s, i) => text(page, s, M, y - i * 13, 10));
    right(page, String(v.quantita), cQty, y, 10);
    right(page, formatCents(v.prezzoUnitarioCents), cPrice, y, 10);
    right(page, formatCents(Math.round(v.quantita * v.prezzoUnitarioCents)), cAmt, y, 10, bold);
    y -= h;
    page.drawLine({ start: { x: M, y: y + 4 }, end: { x: cAmt, y: y + 4 }, thickness: 0.4, color: LINE });
  }

  // totals
  const rows: [string, string, boolean][] = [];
  if (t.manodopera) rows.push([L.labor, formatCents(t.manodopera), false]);
  if (t.sconto) rows.push([L.discount, `-${formatCents(t.sconto)}`, false]);
  rows.push([L.taxable, formatCents(t.imponibile), false]);
  rows.push([L.vat(`${p.ivaBp / 100}%`), formatCents(t.iva), false]);
  rows.push([L.total, formatCents(t.totale), true]);
  const need = rows.length * 18 + 30 + (q.footerNote || p.note ? 60 : 0);
  if (y - need < BOTTOM) {
    page = doc.addPage(A4);
    pages.push(page);
    y = header(page, false) + 10;
  }
  y -= 10;
  for (const [label, value, big] of rows) {
    const size = big ? 13 : 10;
    text(page, label, cPrice - 120, y, size, big ? bold : reg, big ? INK : SOFT);
    right(page, value, cAmt, y, size, big ? bold : reg);
    y -= big ? 22 : 16;
  }
  const notes = [p.note, q.footerNote].filter((x): x is string => !!x?.trim());
  if (notes.length) {
    y -= 10;
    for (const n of notes) for (const s of wrap(n, reg, 9, W)) {
      text(page, s, M, y, 9, reg, SOFT);
      y -= 12;
    }
  }

  pages.forEach((pg, i) => right(pg, L.page(i + 1, pages.length), cAmt, M - 10, 8, reg, SOFT));
  return doc.save();
}
