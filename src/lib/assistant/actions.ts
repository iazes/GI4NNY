// Writes the assistant prepares. A draft is only a proposal: nothing changes until the user taps
// Conferma and `apply` runs. Pure: takes the data, returns new data (the store swaps it in).
import type { Cliente, Dati, Evento, Id, RigaMisura, SchedaMisure, TipoEvento } from '../store/models';
import { words } from './phrases.it';
import { toLocalIso } from './when';

export type Draft =
  | { type: 'cliente'; nome: string; telefono?: string; indirizzo?: string }
  | { type: 'promemoria'; testo: string; inizio: string; tuttoIlGiorno: boolean; clienteId?: Id }
  | { type: 'evento'; tipo: TipoEvento; titolo: string; inizio: string; clienteId?: Id; indirizzo?: string }
  | {
      type: 'misura';
      clienteId: Id;
      schedaId?: Id;
      schedaTitolo: string;
      prodotto: string;
      quantita: number;
      larghezzaMm: number;
      altezzaMm: number;
      trascrizione: string;
    };

export interface Applied {
  dati: Dati;
  /** The id of the record created or changed. */
  id: Id;
  /** Where to look at it. */
  route: string;
}

const newId = (prefix: string) => `${prefix}${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;

export function apply(draft: Draft, dati: Dati, now: Date): Applied {
  const stamp = toLocalIso(now);
  const base = { createdAt: stamp, updatedAt: stamp };

  switch (draft.type) {
    case 'cliente': {
      const c: Cliente = {
        id: newId('c'), ...base, nome: draft.nome,
        telefoni: draft.telefono ? [draft.telefono] : [],
        indirizzi: draft.indirizzo ? [{ etichetta: words.homeLabel, testo: draft.indirizzo }] : [],
        tags: [],
      };
      return { dati: { ...dati, clienti: [...dati.clienti, c] }, id: c.id, route: `/clienti/${c.id}` };
    }
    case 'promemoria': {
      const e: Evento = {
        id: newId('e'), ...base, tipo: 'da_fare', titolo: draft.testo, inizio: draft.inizio,
        tuttoIlGiorno: draft.tuttoIlGiorno, clienteId: draft.clienteId, promemoriaMinuti: draft.tuttoIlGiorno ? [] : [0], fatto: false,
      };
      return { dati: { ...dati, eventi: [...dati.eventi, e] }, id: e.id, route: '/agenda' };
    }
    case 'evento': {
      const e: Evento = {
        id: newId('e'), ...base, tipo: draft.tipo, titolo: draft.titolo, inizio: draft.inizio, tuttoIlGiorno: false,
        clienteId: draft.clienteId, indirizzo: draft.indirizzo, promemoriaMinuti: [60], fatto: false,
      };
      return { dati: { ...dati, eventi: [...dati.eventi, e] }, id: e.id, route: '/agenda' };
    }
    case 'misura': {
      const riga: RigaMisura = {
        id: newId('r'), prodotto: draft.prodotto, quantita: draft.quantita,
        larghezzaMm: draft.larghezzaMm, altezzaMm: draft.altezzaMm, accessori: [], trascrizione: draft.trascrizione,
      };
      const existing = draft.schedaId ? dati.schede.find((s) => s.id === draft.schedaId) : undefined;
      if (existing) {
        const updated: SchedaMisure = { ...existing, updatedAt: stamp, righe: [...existing.righe, riga] };
        return {
          dati: { ...dati, schede: dati.schede.map((s) => (s.id === existing.id ? updated : s)) },
          id: existing.id,
          route: `/misure/${existing.id}`,
        };
      }
      const scheda: SchedaMisure = { id: newId('s'), ...base, clienteId: draft.clienteId, titolo: draft.schedaTitolo, righe: [riga], foto: [] };
      return { dati: { ...dati, schede: [...dati.schede, scheda] }, id: scheda.id, route: `/misure/${scheda.id}` };
    }
  }
}
