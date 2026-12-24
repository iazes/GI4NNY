// An empty data set: a fresh install on the phone. Kept apart from the demo data so the demo
// (20 KB of JSON) is not in the first bundle.
import type { Dati } from './models';

export const emptyData = (): Dati => ({
  clienti: [], note: [], eventi: [], schede: [], preventivi: [], lavori: [],
  documenti: [], certificazioni: [], daSistemare: [], fornitori: [], movimenti: [],
});
