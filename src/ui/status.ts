// Fixed icon and tone per state, so a state is never shown by colour alone.
import type { StatoCertificazione, StatoLavoro, StatoPreventivo } from '../lib/store/models';
import type { LucideName } from './icons';

type Look = { icon: LucideName; tone: 'neutral' | 'ok' | 'warn' | 'danger' | 'info' };

export const lavoroLook: Record<StatoLavoro, Look> = {
  da_iniziare: { icon: 'circle', tone: 'neutral' },
  in_lavorazione: { icon: 'hammer', tone: 'info' },
  pronto_posa: { icon: 'truck', tone: 'warn' },
  completato: { icon: 'circle-check', tone: 'ok' },
};

export const preventivoLook: Record<StatoPreventivo, Look> = {
  da_preparare: { icon: 'pencil', tone: 'neutral' },
  inviato: { icon: 'send', tone: 'info' },
  accettato: { icon: 'circle-check', tone: 'ok' },
  rifiutato: { icon: 'circle-x', tone: 'danger' },
};

export const certLook: Record<StatoCertificazione, Look> = {
  da_richiedere: { icon: 'file-plus', tone: 'warn' },
  richiesta: { icon: 'hourglass', tone: 'info' },
  ricevuta: { icon: 'file-check', tone: 'info' },
  verificata: { icon: 'shield-check', tone: 'ok' },
  non_trovata: { icon: 'file-question-mark', tone: 'danger' },
  discordante: { icon: 'triangle-exclamation-point', tone: 'danger' },
};
