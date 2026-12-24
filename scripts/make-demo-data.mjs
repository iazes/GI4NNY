#!/usr/bin/env node
// Writes src/lib/demo/demo-data.json: invented but realistic Italian data for screens and screenshots.
// Dates are anchored on ANCHOR (a Monday); the app shifts them to the current week at runtime.
// No real person or company is used. Long names are on purpose: they stress the layout.
import { mkdirSync, writeFileSync } from 'node:fs';

const ANCHOR = '2026-12-14';
const at = (dayOffset, hhmm = '09:00') => {
  const d = new Date(`${ANCHOR}T${hhmm}:00`);
  d.setDate(d.getDate() + dayOffset);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00`;
};
const stamp = at(-30);
const base = (id) => ({ id, createdAt: stamp, updatedAt: stamp });

const clienti = [
  { id: 'c01', nome: 'Mario Rossi', telefoni: ['+39 333 1112233'], email: 'mario.rossi@example.it', indirizzi: [{ etichetta: 'Casa', testo: 'Via dei Glicini 12, Sassuolo' }], tags: ['privato'] },
  { id: 'c02', nome: 'Società Cooperativa Edilizia San Giuseppe a r.l.', telefoni: ['+39 0536 123456'], email: 'amministrazione@example.it', indirizzi: [{ etichetta: 'Cantiere', testo: 'Via Giovanni Amendola 118/B, Fiorano Modenese' }], tags: ['impresa'], note: 'Paga a 60 giorni. Chiedere sempre di Paolo.' },
  { id: 'c03', nome: 'Lucia Bianchi', telefoni: ['+39 347 5558899', '+39 0536 998877'], indirizzi: [{ etichetta: 'Casa', testo: 'Corso Cavour 4, Maranello' }], tags: ['privato'] },
  { id: 'c04', nome: 'Giuseppe Esposito', telefoni: ['+39 338 4445566'], indirizzi: [{ etichetta: 'Casa', testo: 'Via Roma 77, Formigine' }], tags: ['privato'] },
  { id: 'c05', nome: 'Hotel Belvedere di Ferrari Anna Maria & C. s.n.c.', telefoni: ['+39 0522 765432'], indirizzi: [{ etichetta: 'Hotel', testo: 'Strada Provinciale 486 km 12, Castelnovo ne’ Monti' }], tags: ['azienda'] },
  { id: 'c06', nome: 'Franco Neri', telefoni: [], indirizzi: [{ etichetta: 'Casa', testo: 'Via Don Minzoni 9, Modena' }], tags: ['privato'], note: 'Senza telefono: scrivere solo per posta o passare.' },
  { id: 'c07', nome: 'Elena Gallo', telefoni: ['+39 349 7771122'], indirizzi: [{ etichetta: 'Casa', testo: 'Via Mazzini 31, Sassuolo' }], tags: ['privato'] },
  { id: 'c08', nome: 'Antonio De Santis', telefoni: ['+39 335 8889900'], indirizzi: [{ etichetta: 'Casa', testo: 'Via Emilia Ovest 210, Modena' }], tags: ['privato'] },
  { id: 'c09', nome: 'Pasticceria Dolce Sosta di Marchetti', telefoni: ['+39 0536 445566'], indirizzi: [{ etichetta: 'Negozio', testo: 'Piazza Garibaldi 3, Sassuolo' }], tags: ['negozio'] },
  { id: 'c10', nome: 'Roberta Fontana', telefoni: ['+39 331 2223344'], indirizzi: [{ etichetta: 'Casa', testo: 'Via Verdi 15, Fiorano Modenese' }], tags: ['privato'] },
].map((c) => ({ ...base(c.id), ...c }));

const evento = (id, tipo, titolo, inizio, extra = {}) => ({
  ...base(id), tipo, titolo, inizio, tuttoIlGiorno: false, promemoriaMinuti: [60], fatto: false, ...extra,
});
const eventi = [
  evento('e01', 'sopralluogo', 'Sopralluogo finestre', at(0, '09:30'), { clienteId: 'c01', indirizzo: 'Via dei Glicini 12, Sassuolo' }),
  evento('e02', 'appuntamento', 'Consegna preventivo veranda', at(0, '15:00'), { clienteId: 'c05', indirizzo: 'Strada Provinciale 486 km 12, Castelnovo ne’ Monti' }),
  evento('e03', 'da_fare', 'Chiamare il fornitore dei vetri', at(-2, '10:00'), { fatto: false }),
  evento('e04', 'da_fare', 'Ordinare maniglie per Bianchi', at(0, '08:00')),
  evento('e05', 'posa', 'Posa finestre Gallo', at(1, '08:00'), { clienteId: 'c07', lavoroId: 'l03', indirizzo: 'Via Mazzini 31, Sassuolo' }),
  evento('e06', 'sopralluogo', 'Misure portone', at(2, '14:30'), { clienteId: 'c04', indirizzo: 'Via Roma 77, Formigine' }),
  evento('e07', 'consegna', 'Arrivo vetri Cristal Sud', at(3, '11:00')),
  evento('e08', 'richiamo', 'Richiamare Neri per il preventivo', at(4, '17:00'), { clienteId: 'c06' }),
];

const riga = (id, prodotto, quantita, larghezzaMm, altezzaMm, extra = {}) => ({
  id, prodotto, quantita, larghezzaMm, altezzaMm, accessori: [], ...extra,
});
const schede = [
  {
    ...base('s01'), clienteId: 'c01', titolo: 'Casa Rossi, piano terra', foto: [],
    righe: [
      riga('r01', 'Finestra', 2, 1200, 1450, { apertura: 'Anta-ribalta', materiale: 'PVC', colore: 'Bianco', vetro: 'Doppio vetro basso emissivo', accessori: ['Zanzariera'], note: 'Soggiorno, muro portante' }),
      riga('r02', 'Finestra', 1, 800, 1450, { apertura: 'Anta-ribalta', materiale: 'PVC', colore: 'Bianco', vetro: 'Doppio vetro basso emissivo' }),
      riga('r03', 'Portafinestra', 1, 1400, 2380, { apertura: 'Due ante', materiale: 'PVC', colore: 'Bianco', vetro: 'Doppio vetro basso emissivo', accessori: ['Tapparella'] }),
    ],
  },
];

const preventivi = [
  { ...base('p01'), numero: '2026/041', clienteId: 'c01', schedaId: 's01', stato: 'inviato', inviatoIl: at(-9), ivaBp: 2200, scontoCents: 15000, manodopera: { modalita: 'a_corpo', valore: 120000 },
    voci: [
      { id: 'v01', descrizione: 'Finestra PVC bianca 1.200 × 1.450 mm, anta-ribalta', quantita: 2, prezzoUnitarioCents: 68000 },
      { id: 'v02', descrizione: 'Finestra PVC bianca 800 × 1.450 mm, anta-ribalta', quantita: 1, prezzoUnitarioCents: 52000 },
      { id: 'v03', descrizione: 'Portafinestra PVC bianca 1.400 × 2.380 mm con tapparella', quantita: 1, prezzoUnitarioCents: 112000 },
    ] },
  { ...base('p02'), numero: '2026/042', clienteId: 'c02', stato: 'inviato', inviatoIl: at(-4), ivaBp: 1000, scontoCents: 0, manodopera: { modalita: 'a_corpo', valore: 450000 },
    voci: [{ id: 'v04', descrizione: 'Finestre PVC per 12 appartamenti, fornitura e posa', quantita: 36, prezzoUnitarioCents: 59000 }] },
  { ...base('p03'), numero: '2026/043', clienteId: 'c05', stato: 'da_preparare', ivaBp: 2200, scontoCents: 0, manodopera: { modalita: 'a_corpo', valore: 0 }, voci: [] },
  { ...base('p04'), numero: '2026/039', clienteId: 'c07', stato: 'accettato', inviatoIl: at(-20), ivaBp: 1000, scontoCents: 0, manodopera: { modalita: 'a_corpo', valore: 90000 },
    voci: [{ id: 'v05', descrizione: 'Finestre PVC antracite 1.000 × 1.300 mm', quantita: 4, prezzoUnitarioCents: 61000 }] },
  { ...base('p05'), numero: '2026/035', clienteId: 'c06', stato: 'rifiutato', inviatoIl: at(-40), ivaBp: 2200, scontoCents: 0, manodopera: { modalita: 'a_corpo', valore: 60000 },
    voci: [{ id: 'v06', descrizione: 'Portoncino blindato', quantita: 1, prezzoUnitarioCents: 185000 }] },
];

const lavoro = (id, titolo, clienteId, stato, extra = {}) => ({ ...base(id), titolo, clienteId, tipo: 'Finestre', stato, materiali: [], foto: [], ...extra });
const lavori = [
  lavoro('l01', 'Veranda Hotel Belvedere', 'c05', 'da_iniziare', { tipo: 'Veranda' }),
  lavoro('l02', 'Portone Esposito', 'c04', 'da_iniziare', { tipo: 'Portone', dataLavorazione: at(5) }),
  lavoro('l03', 'Finestre Gallo', 'c07', 'pronto_posa', { dataPosa: at(1, '08:00'), preventivoId: 'p04', indirizzoPosa: 'Via Mazzini 31, Sassuolo',
    daPortare: [{ id: 'dp1', testo: 'Piede di porco', fatto: false }, { id: 'dp2', testo: 'Silicone trasparente', fatto: false }] }),
  lavoro('l04', 'Finestre Fontana', 'c10', 'in_lavorazione', { dataLavorazione: at(-2) }),
  lavoro('l05', 'Persiane De Santis', 'c08', 'pronto_posa', { tipo: 'Persiane' }),
  lavoro('l06', 'Vetrina Dolce Sosta', 'c09', 'completato', { tipo: 'Vetrina', dataPosa: at(-12) }),
  lavoro('l07', 'Finestre Bianchi', 'c03', 'completato', { dataPosa: at(-25) }),
];

const file = (name, bytes = 200000) => ({ path: `demo/${name}`, mime: 'application/pdf', bytes, sha256: name });
const documenti = [
  { ...base('d01'), tipo: 'ddt', titolo: 'DDT 4821 Cristal Sud', numero: '4821', data: at(-6), fornitoreId: 'f01', lavoroId: 'l04', file: file('ddt-4821.pdf'), verificato: true },
  { ...base('d02'), tipo: 'fattura', titolo: 'Fattura 2026/1188 Cristal Sud', numero: '2026/1188', data: at(-6), fornitoreId: 'f01', lavoroId: 'l04', file: file('fattura-1188.pdf'), verificato: true },
  { ...base('d03'), tipo: 'preventivo', titolo: 'Preventivo 2026/041 Rossi', numero: '2026/041', data: at(-9), clienteId: 'c01', file: file('prev-041.pdf'), verificato: true },
  { ...base('d04'), tipo: 'foto', titolo: 'Foto sopralluogo Neri', data: at(-15), clienteId: 'c06', file: { path: 'demo/neri.jpg', mime: 'image/jpeg', bytes: 900000, sha256: 'neri' }, verificato: false },
  { ...base('d05'), tipo: 'certificazione', titolo: 'DoP vetri DDT 4650', numero: '4650', data: at(-30), fornitoreId: 'f01', lavoroId: 'l07', file: file('dop-4650.pdf'), verificato: true },
  { ...base('d06'), tipo: 'altro', titolo: 'Documento senza nome', file: file('scan-001.pdf'), verificato: false },
];

const certificazioni = [
  { ...base('z01'), ddtNumero: '4821', lavoroId: 'l04', stato: 'da_richiedere', log: [] },
  { ...base('z02'), ddtNumero: '4790', lavoroId: 'l03', stato: 'richiesta', log: [{ quando: at(-3, '10:15'), cosa: 'Richiesta via email a Cristal Sud', esito: 'inviata' }] },
  { ...base('z03'), ddtNumero: '4650', lavoroId: 'l07', stato: 'verificata', documentoId: 'd05', log: [{ quando: at(-28, '16:40'), cosa: 'Certificato ricevuto e controllato', esito: 'ok' }] },
  { ...base('z04'), ddtNumero: '4602', lavoroId: 'l06', stato: 'non_trovata', log: [{ quando: at(-11, '09:05'), cosa: 'Cercato nel portale', esito: 'non trovato' }] },
  { ...base('z05'), ddtNumero: '4577', lavoroId: 'l07', stato: 'discordante', log: [{ quando: at(-18, '11:20'), cosa: 'Le misure non coincidono con il DDT', esito: 'da controllare' }] },
];

const daSistemare = [
  { ...base('x01'), testo: 'chiama il vetraio domani mattina per i fumé', quando: at(0, '07:50'), motivo: 'offline' },
  { ...base('x02'), testo: 'misure rossi cucina uno e venti per uno e quarantacinque', quando: at(-1, '17:20'), motivo: 'non_capito' },
];

const fornitori = [
  { id: 'f01', nome: 'Cristal Sud', categoria: 'Vetri', telefono: '+39 0836 000000', email: 'ordini@example.it', portale: { url: 'https://cristalsud.lisec-sw.com', tipo: 'lisec' } },
  { id: 'f02', nome: 'Profili Emilia', categoria: 'Profili PVC', telefono: '+39 059 000000', whatsapp: '+39 333 0000000' },
];

// Income and expenses of the last weeks (SPEC §4.12). One purchase still waits for its invoice.
const mov = (id, tipo, giorni, cents, voce, extra = {}) => ({ ...base(id), tipo, data: at(giorni, '12:00'), importoCents: cents, voce, ...extra });
const movimenti = [
  mov('m01', 'entrata', 0, 185000, 'Lavori', { clienteId: 'c09', lavoroId: 'l06', metodo: 'Bonifico', descrizione: 'Saldo vetrina' }),
  mov('m02', 'uscita', 0, 8500, 'Carburante', { descrizione: 'Gasolio', metodo: 'Carta' }),
  mov('m03', 'uscita', -1, 34000, 'Vetri', { fornitore: 'Cristal Sud', lavoroId: 'l04', documento: { tipo: 'fattura', numero: '2026/1188' } }),
  { ...base('m04'), tipo: 'uscita', data: at(-2, '09:30'), voce: 'Materiali', fornitore: 'Profili Emilia', lavoroId: 'l04', descrizione: 'Pannelli', documento: { tipo: 'ddt', numero: '7731' }, inAttesaFattura: true },
  mov('m05', 'entrata', -3, 120000, 'Acconti', { clienteId: 'c07', lavoroId: 'l03', metodo: 'Contanti', descrizione: 'Acconto finestre' }),
  mov('m06', 'uscita', -4, 4200, 'Ferramenta', { descrizione: 'Viti e silicone', metodo: 'Contanti' }),
  mov('m07', 'uscita', -9, 2500, 'Smaltimento', { descrizione: 'Discarica porta vecchia' }),
  mov('m08', 'entrata', -18, 98000, 'Lavori', { clienteId: 'c03', lavoroId: 'l07', metodo: 'Bonifico' }),
  mov('m09', 'uscita', -20, 26000, 'Mezzo', { descrizione: 'Gomme' }),
];

const out = { anchor: ANCHOR, clienti, note: [], eventi, schede, preventivi, lavori, documenti, certificazioni, daSistemare, fornitori, movimenti };
mkdirSync('src/lib/demo', { recursive: true });
writeFileSync('src/lib/demo/demo-data.json', JSON.stringify(out, null, 1) + '\n');
console.log(`Demo data: ${clienti.length} clienti, ${eventi.length} eventi, ${preventivi.length} preventivi, ${lavori.length} lavori, ${movimenti.length} movimenti`);
