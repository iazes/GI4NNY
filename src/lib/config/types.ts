// Shape of the user configuration. The documented example is config/gi4nny.config.example.json.

export interface SupplierConfig {
  id: string;
  nome: string;
  categoria: string;
  telefono?: string;
  email?: string;
  whatsapp?: string;
  preferredChannel?: 'email' | 'whatsapp' | 'telefono';
  portal?: { type: string; url: string; httpsVerified?: boolean; automation?: boolean; configFile?: string };
  priceRequest?: { body: string };
  certificateRequest?: { subject: string; body: string };
}

export interface GlassProfile {
  id: string;
  nome: string;
  /** True for placeholder thicknesses: the screen warns that they must be checked. */
  daVerificare?: boolean;
  telaio: { latoMm: number; sopraMm: number; sottoMm: number };
  anta: { latoMm: number; sopraMm: number; sottoMm: number };
}

export interface GlassCalcConfig {
  battutaMm: number;
  ariaCentraleMm: number;
  ariaVetroMm: number;
  /** false: ariaVetroMm is the total gap; true: it is per side. */
  ariaVetroPerLato: boolean;
  dividiPerAnte: boolean;
  arrotonda: 'giu' | 'vicino';
  profili: GlassProfile[];
}

export interface PricingConfig {
  prezziMq: { id: string; nome: string; centsMq: number }[];
  minimoMq: number;
  /** cents null = to be asked: the quote makes the user type it. */
  sovrapprezzi: { id: string; nome: string; tipo: 'mq' | 'pezzo' | 'percentuale'; cents: number | null; percentuale?: number }[];
  vociFisse: { id: string; nome: string; cents: number | null }[];
}

export interface LedgerConfig {
  startDate: string;
  importiConIva: boolean;
  vociUscita: string[];
  vociEntrata: string[];
  metodi: string[];
  /** Spoken word -> voce ("gasolio" -> "Carburante"). */
  alias: Record<string, string>;
}

export interface Config {
  configVersion: number;
  profile: string;
  user: { name: string; callMe: string; locale: string; timezone: string };
  assistant: {
    displayName: string;
    spokenName: string;
    speakReplies: boolean;
    speechRate: number;
    micMode: 'hold' | 'tap';
    silenceTimeoutMs: number;
    memoryTurns: number;
    /** Trigger phrases per intent and stop words. Keys starting with "_" are notes. */
    vocabulary: Record<string, string[] | string>;
  };
  security: { lockOnOpen: boolean; relockAfterMinutes: number; flagSecure: boolean; allowAppPinFallback: boolean };
  ui: { theme: 'system' | 'light' | 'dark'; textScale: number; tabs: string[]; labels: Record<string, string> };
  modules: Record<string, boolean>;
  units: { lengthInput: string[]; lengthDisplay: string };
  money: { currency: string; vatRatesBp: number[]; defaultVatBp: number; laborMode: string; laborValue: number; rounding: string };
  quotes: { numberFormat: string; validityDays: number; template: string; footerNote: string };
  reminders: {
    quoteSentAfterDays: number;
    supplierReplyAfterDays: number;
    readyWithoutPosaAfterDays: number;
    briefingTime: string;
    backupEveryDays: number;
  };
  business: Record<string, string>;
  suppliers: SupplierConfig[];
  glassCalc: GlassCalcConfig;
  pricing: PricingConfig;
  ledger: LedgerConfig;
}
