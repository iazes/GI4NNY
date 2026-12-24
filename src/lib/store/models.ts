// Data model. Lengths are integer millimetres, money is integer cents, VAT is in basis points (2200 = 22%).
// Never use floats for money or measures. See docs/ARCHITECTURE.md §4.

export type Id = string;

export interface Base {
  id: Id;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface Indirizzo {
  etichetta: string;
  testo: string;
  lat?: number;
  lng?: number;
}

export interface Cliente extends Base {
  nome: string;
  telefoni: string[];
  email?: string;
  indirizzi: Indirizzo[];
  note?: string;
  codiceFiscaleOPIva?: string;
  tags: string[];
}

export interface Nota extends Base {
  testo: string;
  trascrizioneOriginale?: string;
  clienteId?: Id;
  lavoroId?: Id;
  fatta: boolean;
}

export type TipoEvento =
  | 'sopralluogo'
  | 'appuntamento'
  | 'posa'
  | 'consegna'
  | 'richiamo'
  | 'scadenza'
  | 'da_fare';

export interface Evento extends Base {
  tipo: TipoEvento;
  titolo: string;
  inizio: string;
  fine?: string;
  tuttoIlGiorno: boolean;
  clienteId?: Id;
  lavoroId?: Id;
  indirizzo?: string;
  promemoriaMinuti: number[];
  fatto: boolean;
}

export interface FileRef {
  path: string;
  mime: string;
  bytes: number;
  sha256: string;
}

export interface RigaMisura {
  id: Id;
  prodotto: string;
  quantita: number;
  larghezzaMm: number;
  altezzaMm: number;
  apertura?: string;
  materiale?: string;
  colore?: string;
  vetro?: string;
  accessori: string[];
  note?: string;
  trascrizione?: string;
}

export interface SchedaMisure extends Base {
  clienteId: Id;
  titolo: string;
  righe: RigaMisura[];
  foto: FileRef[];
  note?: string;
}

export type StatoPreventivo = 'da_preparare' | 'inviato' | 'accettato' | 'rifiutato';

export interface Voce {
  id: Id;
  descrizione: string;
  quantita: number;
  prezzoUnitarioCents: number;
  rigaMisuraId?: Id;
  /** How the price was made, so it can be worked out again when the type or a surcharge changes. */
  calcolo?: VoceCalcolo;
}

export type VoceCalcolo =
  | { kind: 'mq'; tipo: string; larghezzaMm: number; altezzaMm: number; sovrapprezzi: string[]; prodotto: string }
  | { kind: 'fissa'; id: string };

export interface Preventivo extends Base {
  numero: string;
  clienteId: Id;
  schedaId?: Id;
  voci: Voce[];
  manodopera: { modalita: string; valore: number };
  scontoCents: number;
  ivaBp: number;
  stato: StatoPreventivo;
  inviatoIl?: string;
  validoFinoA?: string;
  note?: string;
  pdf?: FileRef;
}

export type StatoLavoro = 'da_iniziare' | 'in_lavorazione' | 'pronto_posa' | 'completato';

export interface Lavoro extends Base {
  titolo: string;
  clienteId: Id;
  preventivoId?: Id;
  tipo: string;
  indirizzoPosa?: string;
  stato: StatoLavoro;
  dataLavorazione?: string;
  dataPosa?: string;
  materiali: string[];
  note?: string;
  foto: FileRef[];
  /** Tools and parts to bring next time ("piede di porco"). Shown before leaving for the job. */
  daPortare?: DaPortare[];
}

export interface DaPortare {
  id: Id;
  testo: string;
  fatto: boolean;
}

export type TipoMovimento = 'entrata' | 'uscita';
export type TipoDocMovimento = 'ddt' | 'fattura' | 'scontrino' | 'ricevuta';

/** One payment received or made for the business (SPEC §4.12). Not accounting: a running control. */
export interface Movimento extends Base {
  tipo: TipoMovimento;
  /** Local date-time of the payment (or of the DDT while the invoice is missing). */
  data: string;
  /** Integer cents. Missing while a purchase waits for its invoice. */
  importoCents?: number;
  /** Category from config.ledger ("Carburante", "Materiali", "Lavori"). */
  voce: string;
  descrizione?: string;
  clienteId?: Id;
  lavoroId?: Id;
  fornitore?: string;
  metodo?: string;
  documento?: { tipo: TipoDocMovimento; numero?: string; data?: string };
  /** Bought with a DDT only: the amount comes with the invoice. */
  inAttesaFattura?: boolean;
  /** What was said, kept under the record. */
  trascrizione?: string;
}

export type TipoDocumento =
  | 'preventivo'
  | 'fattura'
  | 'ddt'
  | 'ordine'
  | 'scheda_tecnica'
  | 'certificazione'
  | 'doc_cliente'
  | 'foto'
  | 'altro';

export interface Documento extends Base {
  tipo: TipoDocumento;
  file: FileRef;
  titolo: string;
  numero?: string;
  data?: string;
  fornitoreId?: Id;
  clienteId?: Id;
  lavoroId?: Id;
  verificato: boolean;
}

export type StatoCertificazione =
  | 'da_richiedere'
  | 'richiesta'
  | 'ricevuta'
  | 'verificata'
  | 'non_trovata'
  | 'discordante';

export interface Certificazione extends Base {
  ddtNumero?: string;
  fatturaNumero?: string;
  ordineNumero?: string;
  documentoId?: Id;
  lavoroId?: Id;
  stato: StatoCertificazione;
  log: { quando: string; cosa: string; esito: string }[];
}

export interface DaSistemare extends Base {
  testo: string;
  quando: string;
  motivo: 'offline' | 'non_capito' | 'errore';
}

export interface Fornitore {
  id: Id;
  nome: string;
  categoria: string;
  telefono?: string;
  whatsapp?: string;
  email?: string;
  portale?: { url: string; tipo: 'lisec' | 'altro' };
}

export interface Dati {
  clienti: Cliente[];
  note: Nota[];
  eventi: Evento[];
  schede: SchedaMisure[];
  preventivi: Preventivo[];
  lavori: Lavoro[];
  documenti: Documento[];
  certificazioni: Certificazione[];
  daSistemare: DaSistemare[];
  fornitori: Fornitore[];
  movimenti: Movimento[];
}
