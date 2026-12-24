// Builds what the bot needs from the configuration and the data. Pure, so tests and the UI share it.
import type { Profile } from '../config/load';
import type { Config } from '../config/types';
import type { Dati } from '../store/models';
import type { BotContext } from './bot';
import { buildVocabulary, type Vocabulary } from './vocabulary';

let cache: { key: unknown; profile: unknown; vocab: Vocabulary } | null = null;

export function makeContext(config: Config, profile: Profile, dati: Dati, now = new Date()): BotContext {
  // The vocabulary only changes when the configuration does.
  if (!cache || cache.key !== config.assistant.vocabulary || cache.profile !== profile) {
    cache = { key: config.assistant.vocabulary, profile, vocab: buildVocabulary(config.assistant.vocabulary, profile) };
  }
  return {
    dati,
    now,
    vocab: cache.vocab,
    assistantName: config.assistant.spokenName || config.assistant.displayName,
    userName: config.user.callMe || config.user.name,
    lengthInput: config.units.lengthInput,
    eventLabels: profile.eventTypes,
    glass: config.glassCalc,
    ledger: config.ledger,
  };
}
