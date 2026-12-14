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
    `Sono ${name}. Ti leggo l’agenda, cerco i clienti, li chiamo, ti porto da loro e segno clienti, promemoria, appuntamenti e misure. Prima di scrivere qualcosa ti chiedo sempre conferma.`,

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
} as const;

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
  ],
  fallback: ['Cosa ho oggi?', 'Cerca cliente Rossi', 'Cosa sai fare?'],
} as const;
