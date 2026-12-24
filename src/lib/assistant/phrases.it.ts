// What the assistant says. Spoken Italian, informal "tu", short: result first, at most one question.
// These lines are also read aloud, so no symbols, no lists, no emoji. UI labels stay in i18n/it.ts.

const n = (k: number, one: string, many: string) => (k === 1 ? `1 ${one}` : `${k} ${many}`);

/** "alle 9", "alle 9:30", "all'una" */
export const atHour = (h: number, m: number) => {
  const mm = m ? `:${String(m).padStart(2, '0')}` : '';
  return h === 1 || h === 13 ? `all'una${mm}` : `alle ${h}${mm}`;
};

export const say = {
  hello: (user: string) => (user ? `Ciao ${user}, dimmi.` : 'Ciao, dimmi.'),
  helloHint: 'Puoi parlarmi o scrivere. Per esempio:',

  fallback: 'Questa non l’ho capita. Prova a dirla così:',
  empty: 'Non ho sentito niente. Riprova.',

  help: (name: string) =>
    `Sono ${name}. Ti leggo l’agenda, cerco i clienti, li chiamo e ti porto da loro. Segno clienti, promemoria, appuntamenti, misure, spese e incassi, ti calcolo i vetri e ti ricordo cosa portare. Prima di scrivere qualcosa ti chiedo sempre conferma.`,

  // glass
  glass: (vetro: string, anta: string, ante: number) =>
    ante === 1 ? `Il vetro viene ${vetro}. L’anta ${anta}.` : `Ogni vetro viene ${vetro}. Ogni anta ${anta}.`,
  glassCheck: 'Attenzione: gli spessori del profilo sono di esempio, vanno controllati nelle impostazioni.',
  glassNoSize: 'Dimmi le misure del telaio, per esempio: vetri per finestra 120 per 145, due ante.',
  glassError: {
    misure: 'Queste misure non tornano. Ridimmele, per esempio 120 per 145.',
    ante: 'Quante ante? Da una a sei.',
    troppoPiccolo: 'Con queste misure il vetro non ci sta. Controlla le misure o il profilo.',
  },

  // money
  ledger: (period: string, inn: string, out: string, rest: string) => `${period} hai incassato ${inn} e speso ${out}. Restano ${rest}.`,
  ledgerMinus: (period: string, inn: string, out: string, rest: string) => `${period} hai incassato ${inn} e speso ${out}. Sei sotto di ${rest}.`,
  ledgerEmpty: (period: string) => `${period} non hai segnato né spese né incassi.`,
  ledgerWaiting: (k: number) => (k === 1 ? 'Una spesa aspetta ancora la fattura.' : `${k} spese aspettano ancora la fattura.`),
  waitingNone: 'Nessuna spesa aspetta la fattura.',
  waitingSome: (k: number, first: string) =>
    k === 1 ? `Una spesa aspetta la fattura: ${first}.` : `${k} spese aspettano la fattura. La più vecchia: ${first}.`,
  askExpense: 'Segno questa spesa?',
  askIncome: 'Segno questo incasso?',
  askWaiting: 'Segno l’acquisto? L’importo lo metti quando arriva la fattura.',
  askInvoice: 'Metto l’importo della fattura su questo acquisto?',
  noAmount: 'Quanto? Dimmi la cifra, per esempio 85 euro.',
  noIncomeAmount: 'Quanto ti ha dato? Dimmi la cifra, per esempio 1.200 euro.',
  noInvoiceAmount: 'Di quanto è la fattura?',
  noWaitingFrom: (who: string) => `Non ho acquisti di ${who} che aspettano la fattura. Se è una spesa nuova dimmi: ho pagato, la cifra e cosa.`,
  noWaiting: 'Non ho acquisti che aspettano la fattura. Se è una spesa nuova dimmi: ho pagato, la cifra e cosa.',
  whichWaiting: (k: number) => `Ci sono ${k} acquisti che aspettano la fattura. Dimmi anche il fornitore.`,

  // to bring
  bringNone: (job: string) => `Per ${job} non hai niente da portare.`,
  bringSome: (job: string, list: string) => `Per ${job} porta: ${list}.`,
  bringAllNone: 'Non hai segnato niente da portare.',
  askBring: 'Lo aggiungo alle cose da portare?',
  noBringText: 'Cosa devi portare?',
  noJob: (name: string) => `${name} non ha lavori aperti. Le cose da portare si segnano su un lavoro.`,
  bringWhichClient: 'Da quale cliente? Dimmi per esempio: da Gallo porta il piede di porco.',

  // agenda
  agendaNone: (day: string) => `${day} non hai niente in agenda.`,
  agendaSome: (day: string, k: number, first: string) =>
    k === 1 ? `${day} hai una cosa: ${first}.` : `${day} hai ${k} cose. La prima: ${first}.`,
  agendaTodo: (k: number) => (k === 1 ? 'E c’è 1 cosa da fare.' : `E ci sono ${k} cose da fare.`),

  // lists
  quotesNone: 'Nessun preventivo in attesa di risposta.',
  quotesSome: (k: number, who: string, days: number) =>
    `${n(k, 'preventivo aspetta', 'preventivi aspettano')} risposta. Il più vecchio è di ${who}, da ${n(days, 'giorno', 'giorni')}.`,
  readyNone: 'Nessun lavoro pronto senza data di posa.',
  readySome: (k: number, first: string) =>
    k === 1 ? `C’è un lavoro pronto senza data: ${first}.` : `Ci sono ${k} lavori pronti senza data. Il primo: ${first}.`,
  fixNone: 'Non c’è niente da sistemare.',
  fixSome: (k: number) => `Ci sono ${n(k, 'cosa da sistemare', 'cose da sistemare')}.`,
  fixAndCerts: (k: number, c: number) => `Ci sono ${n(k, 'cosa da sistemare', 'cose da sistemare')} e ${n(c, 'certificato da chiedere', 'certificati da chiedere')}.`,
  certsNone: 'Nessun certificato da chiedere.',
  certsSome: (k: number, ddt: string) =>
    k === 1 ? `C’è un certificato da chiedere, ${ddt}.` : `Ci sono ${k} certificati da chiedere. Il primo è del ${ddt}.`,

  // clients
  whichClient: (k: number) => `Ho trovato ${k} clienti. Quale?`,
  noClient: (q: string) => `Non trovo nessun cliente che si chiama ${q}.`,
  noClientName: 'Di quale cliente?',
  clientFound: (name: string, where?: string) => (where ? `${name}, ${where}.` : `${name}.`),
  callAsk: (name: string, phone: string) => `Chiamo ${name} al ${phone}?`,
  noPhone: (name: string) => `${name} non ha un numero salvato.`,
  goAsk: (where: string) => `Ti porto in ${where}. Tocca per aprire Maps.`,
  noAddress: (name: string) => `${name} non ha un indirizzo salvato.`,
  noPlace: 'Dove ti porto? Dimmi un cliente o un indirizzo.',
  eventAt: (time: string, what: string) => `${time} ${what}`,

  // writes: what the card says above the fields
  askNewClient: 'Segno questo cliente?',
  askReminder: 'Segno questo promemoria?',
  askEvent: 'Metto in agenda?',
  askMeasure: 'Aggiungo questa misura?',
  askWhen: 'Per quando? Dimmi per esempio giovedì alle 9.',
  noMeasure: 'Non ho capito le misure. Dimmi per esempio: finestra 120 per 145.',
  noReminderText: 'Cosa ti devo ricordare?',
  noNewClientName: 'Come si chiama il cliente?',
  sameName: (name: string) => `C’è già un cliente che si chiama ${name}.`,
  notInList: (name: string) => `${name}, non è tra i clienti`,

  // after confirm / cancel
  savedClient: (name: string) => `Fatto, ${name} è tra i clienti.`,
  savedReminder: (when: string) => `Fatto, te lo ricordo ${when}.`,
  savedEvent: (when: string) => `Fatto, è in agenda ${when}.`,
  savedMeasure: (scheda: string) => `Fatto, misura aggiunta a ${scheda}.`,
  savedExpense: 'Fatto, spesa segnata.',
  savedIncome: 'Fatto, incasso segnato.',
  savedWaiting: 'Fatto, l’acquisto aspetta la fattura.',
  savedInvoice: 'Fatto, importo della fattura segnato.',
  savedBring: (what: string, job: string) => `Fatto, ${what} è tra le cose da portare per ${job}.`,
  cancelled: 'Va bene, non ho segnato niente.',
  see: 'Vedi',
  correctHint: 'Correggi la frase e mandala di nuovo.',

  // voice
  listening: 'Ti ascolto',
  voiceUnavailable: 'Il microfono qui non c’è ancora. Intanto scrivi.',
  voiceDenied: 'Non ho il permesso di usare il microfono.',
} as const;

/** Labels of the fields on the confirm card. */
export const fieldLabel = {
  name: 'Nome',
  phone: 'Telefono',
  address: 'Indirizzo',
  what: 'Cosa',
  when: 'Quando',
  type: 'Tipo',
  client: 'Cliente',
  product: 'Prodotto',
  size: 'Misure',
  quantity: 'Quantità',
  sheet: 'Scheda',
  note: 'Attenzione',
  amount: 'Importo',
  category: 'Voce',
  supplier: 'Fornitore',
  document: 'Documento',
  method: 'Pagato con',
  job: 'Lavoro',
  day: 'Giorno',
  bring: 'Da portare',
  purchase: 'Acquisto',
} as const;

export const words = {
  homeLabel: 'Casa',
  unknownProduct: 'Pezzo',
  allDay: 'tutto il giorno',
  newSheet: (date: string) => `Misure del ${date}`,
  newSheetLabel: (title: string) => `${title} (nuova)`,
  pieces: (k: number) => (k === 1 ? '1 pezzo' : `${k} pezzi`),
  waiting: (days: number) => (days === 1 ? 'da 1 giorno' : `da ${days} giorni`),
  noDate: 'senza data di posa',
  ddt: (num: string) => `DDT ${num}`,
  withClient: (label: string, name: string) => `${label} da ${name}`,
  toInvoice: 'da mettere quando arriva la fattura',
  docLabel: { ddt: 'DDT', fattura: 'Fattura', scontrino: 'Scontrino', ricevuta: 'Ricevuta' } as Record<string, string>,
  periodWord: { oggi: 'Oggi', settimana: 'Questa settimana', mese: 'Questo mese', anno: 'Quest’anno' } as Record<string, string>,
  stepLine: (label: string, formula: string, mm: string) => `${label}: ${formula} = ${mm}`,
  glassOrder: 'Per il vetraio',
  sashes: (k: number) => (k === 1 ? '1 anta' : `${k} ante`),
} as const;

/** Euro amounts as they are read aloud: "85 euro", "85,50 euro", "1.200 euro". */
export function euro(cents: number): string {
  const abs = Math.abs(cents);
  const e = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const c = abs % 100;
  return `${e}${c ? `,${String(c).padStart(2, '0')}` : ''} euro`;
}

/** Example phrases shown as chips. They must all be understood by the bot (unit test). */
export const examples = {
  start: ['Cosa ho oggi?', 'Preventivi in attesa', 'Ricordami di chiamare il vetraio domani alle 9'],
  help: [
    'Cosa ho domani?',
    'Chiama Mario Rossi',
    'Portami da Esposito',
    'Lavori pronti senza data',
    'Cosa c’è da sistemare?',
    'Nuovo cliente Mario Bruno 3331234567',
    'Fissa un sopralluogo da Esposito giovedì alle 9',
    'Aggiungi misura finestra 120 per 145 al cliente Rossi',
    'Calcola i vetri per finestra 120 per 145, due ante',
    'Ho pagato 85 euro di gasolio',
    'Rossi mi ha pagato 1.200 euro con bonifico',
    'Quanto ho speso questo mese?',
    'Da Gallo porta il piede di porco',
  ],
  fallback: ['Cosa ho oggi?', 'Cerca cliente Rossi', 'Cosa sai fare?'],
} as const;
