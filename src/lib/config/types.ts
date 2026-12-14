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
}
