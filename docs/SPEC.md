# GI4NNY — Specifica di prodotto

> Principio guida: **la tecnologia deve lavorare al posto suo, non creargli altro lavoro.**
> Il successo si misura in passaggi e minuti tolti, non in numero di funzioni.

Fonte: brief di progetto di Nicola (2026-12-14) + risposte già raccolte in chat. Ogni fatto è
marcato **[V]** verificato (detto da Nicola) o **[I]** ipotesi/decisione di progetto da validare.
Le domande ancora aperte sono in `docs/OPEN-QUESTIONS.md`. Il codice non deve dare per certe le [I]:
le rende configurabili.

---

## 1. L'utente

- [V] Artigiano che lavora da solo: finestre, porte, portoncini, verande, vetrate e strutture su misura, dalla costruzione alla posa.
- [V] Usa uno smartphone **Android**. Non ha un computer.
- [V] Sa usare WhatsApp, vocali, foto, email, Google Maps, calendario.
- [V] **Usa molto la dettatura vocale** per scrivere. Prende appunti sull'agenda di carta, con vocali a sé stesso o a memoria.
- [V] Preventivi oggi: scheda tecnica con misure e richieste del cliente → chiede il prezzo del materiale alla ditta fornitrice → aggiunge la manodopera "a modo suo" → scrive il preventivo a mano su carta prestampata. Circa 10–15 al mese (stima non sicura).
- [V] Le fatture le emette il commercialista; lui gli passa i dati a voce, su carta o WhatsApp.
- [V] Recupera le certificazioni dei vetri (DoP) del fornitore Cristal Sud da un portale web complicato.
- [V] Nicola vuole disegnare lui la grafica dei preventivi.
- [I] Età e dimestichezza: trattarlo come un utente esperto del suo mestiere ma non di app gestionali. Nessuna formazione: deve capire tutto al primo uso.
- [I] Ambiente: laboratorio rumoroso, mani sporche, sole, furgone, casa del cliente.

Dall'intervista del 19/12/2026 (Nicola con il papà, in macchina):
- [V] La mattina perde tempo tra fatture e messaggi ai clienti, e arriva tardi al montaggio. Durante il giorno passano clienti in officina a chiedere.
- [V] Va a prendere il materiale di persona per non aspettare le consegne.
- [V] Sviluppo dei vetri: lo fa con la calcolatrice dagli spessori dei profili; un passaggio sbagliato = vetro ordinato sbagliato (§4.11).
- [V] Preventivi: spesso **non li fa** per non perdere tempo, ma gli serve una prova scritta (un cliente non lo paga). Prezzo al metro quadro (taglio termico 400 €/m² IVA esclusa, materiale e posa) più sovrapprezzi, e le voci scritte una per una (infissi, cassonetti, motori, tapparelle, serratura, cancellate). Li manda su WhatsApp.
- [V] Vuole sapere **in ogni momento** quanto ha incassato e speso (giorno, settimana, mese, anno), segnando entrate e uscite **a voce**, con la voce di spesa. Il 90% degli acquisti arriva prima con il DDT, la fattura dopo. Da gennaio 2027 (§4.12).
- [V] Si dimentica gli attrezzi giusti (finestrino incastrato, piede di porco): lista "da portare" per lavoro (§4.5).
- [V] Si serve da 2 ditte di profili e 1–3 di ferramenta; ha i prezzi in testa. Nicola gli ha parlato di prendere i prezzi dai siti dei fornitori (§4.13).

## 2. Il flusso di lavoro e dove interviene l'app

| Fase | Oggi (problema) | Cosa fa GI4NNY | Livello |
|---|---|---|---|
| Contatto cliente | Numero e richiesta su agenda o memoria, rischio di perderli | "Segna Rossi Mario, 333…, vuole due finestre in cucina" → cliente + nota + promemoria richiamo | L1 |
| Sopralluogo | Appuntamento da ricordare, indirizzo da cercare | Evento in agenda, notifica, "Portami da Rossi" apre Maps | L1 |
| Misure | Scritte a mano, poi ricopiate due volte | **Scheda misure** dettata una volta sola, con conferma visiva dei numeri | L1 |
| Richiesta prezzi al fornitore | Riscrive le misure per il fornitore, attende | Dalla scheda genera il messaggio/PDF per il fornitore, lo manda con WhatsApp o email; promemoria se non risponde | L1 |
| Preventivo | Scritto a mano su carta prestampata | Voci da scheda + prezzi fornitore + manodopera (regola sua, configurabile) + IVA → **PDF con la grafica di Nicola** → WhatsApp | L1 |
| Attesa risposta | Si dimentica chi deve rispondere | Stato del preventivo + promemoria dopo N giorni | L1 |
| Conferma → lavoro | Nessuna scheda di lavoro | "Rossi ha accettato" → diventa **lavoro** con misure, materiali, date | L1 |
| Ordine materiali, lavorazione | Su carta | Stato del lavoro: da iniziare / in lavorazione / pronto per la posa / completato | L1 |
| Posa | Indirizzo, misure, accessori da ricordare | Scheda del giorno con tutto, foto prima/dopo | L1 |
| Documenti (DDT, fatture fornitori, ordini) | Carta sparsa | Foto o PDF condiviso → scrive lui numero e data (finché non lo fa il documento aspetta in "Da sistemare") → collegato al lavoro | L1 |
| Certificazioni vetri | Portale lento e complicato | Richiesta guidata da DDT/fattura, archiviazione nel lavoro giusto, controllo corrispondenze (`docs/CERTIFICATES.md`) | L1 base, L2 automatica |
| Sviluppo vetri | Calcolatrice, passaggi a memoria, rischio di ordinare il vetro sbagliato | "Vetri per finestra 120 per 145, due ante" → misure di ante e vetri con ogni passaggio (§4.11) | L1 |
| Soldi | Per sapere come va deve ricostruire tutto a ritroso | Spese e incassi a voce, DDT poi fattura, totali al momento (§4.12) | L1 |
| Chiusura e commercialista | Dati dettati al telefono | Riepilogo del lavoro/mese pronto da girare su WhatsApp | L2 |

## 3. Livelli e priorità

Valutazione: **Impatto** (tempo o errori tolti) × **Fattibilità** (difficoltà + manutenzione). A = alto.

### Livello 1 — Essenziale (prima versione installata sul telefono)
| Funzione | Problema risolto | Frequenza | Impatto | Fattibilità | Priorità |
|---|---|---|---|---|---|
| Assistente vocale (push-to-talk) con scheda di conferma | Digitare è lento; la voce è già il suo modo | Più volte al giorno | A | A | 1 |
| Oggi (dashboard essenziale) | Non sapere cosa fare/cosa manca | Ogni mattina | A | A | 1 |
| Note e promemoria a voce | Appunti dispersi, dimenticanze | Ogni giorno | A | A | 1 |
| Clienti (scheda unica) | Dati sparsi tra agenda e telefono | Ogni giorno | A | A | 1 |
| Agenda (sopralluoghi, pose, richiami, scadenze) + notifiche | Appuntamenti persi | Ogni giorno | A | A | 2 |
| Scheda misure → richiesta fornitore | Misure scritte 2–3 volte | 10–15/mese | A | A | 2 |
| Preventivo PDF con grafica di Nicola, stati, duplica | Scrittura a mano, nessuno storico | 10–15/mese | A | M | 2 |
| Lavori con 4 stati e foto | Non sapere a che punto è ogni lavoro | Ogni giorno | A | A | 3 |
| Certificazioni: archivio + richiesta via email/portale manuale assistito + controllo corrispondenze | Ricerca lunga, documenti persi | Alcune volte al mese | A | M | 3 |
| Blocco con impronta, dati cifrati, backup cifrato | Telefono perso = dati clienti esposti o persi | Sempre | A | A | 1 |
| Calcolo vetri dalle misure del telaio | Calcoli a mano, vetri sbagliati | Ogni lavoro | A | A | 1 |
| Preventivo al m² dal cliente, PDF su WhatsApp | Preventivi non fatti, nessuna prova scritta | 10–15/mese | A | M | 2 |
| Entrate e uscite a voce, totali al momento | Non sa come va senza rifare i conti | Ogni giorno | A | A | 2 |
| Lista "da portare" per lavoro | Attrezzo dimenticato, viaggio in più | Ogni settimana | M | A | 2 |

### Livello 2 — Automazioni
- Proposta automatica del lavoro a cui collegare un documento, dai dati scritti a mano (numero DDT, cliente).
- Recupero certificazioni guidato nel portale dentro l'app (solo se il portale le contiene: vedi BLOCKER in OPEN-QUESTIONS).
- Briefing del mattino (notifica + lettura a voce), avvisi su preventivi senza risposta e lavori senza data di posa.
- Riepilogo per il commercialista.
- GI4NNY come assistente predefinito di Android (pressione lunga), scorciatoie e widget "Parla".
- Messaggi pronti per clienti e fornitori (WhatsApp).
- Modelli di lavorazioni ricorrenti.

### Livello 3 — Evoluzione
- Scheda di presentazione "wow" durante il sopralluogo (grafica di Nicola, senza prezzi).
- Stima indicativa del prezzo dallo storico dei prezzi fornitore.
- Compilazione automatica delle credenziali del portale con conferma biometrica.
- Aggiornamento dell'app senza passare dal computer di Nicola.
- Profili per altri mestieri (l'architettura lo permette già: `config/profiles/`).

## 4. Moduli

### 4.1 Oggi (schermata iniziale)
Una colonna, niente grafici. In ordine: appuntamenti di oggi (ora, cliente, indirizzo, tasto Maps) ·
cose da fare oggi e in ritardo · preventivi in attesa da più di N giorni · lavori pronti per la posa senza data ·
documenti/certificazioni da recuperare. Ogni riga ha una sola azione evidente. Se non c'è niente: "Oggi
niente in agenda." e il microfono.

### 4.2 Assistente
- Tasto microfono grande, sempre raggiungibile (in basso a destra, pollice). Tieni premuto o tocca-e-parla (configurabile).
- Trascrizione in diretta visibile, poi risposta scritta + letta ad alta voce (disattivabile).
- **Leggere/cercare**: risponde subito. **Scrivere/modificare/mandare**: mostra la scheda di conferma.
- Misure, quantità e prezzi: sempre mostrati in cifre con unità prima di salvare; la trascrizione originale resta visibile sotto.
- L'assistente ("Gianny", nome in config) gira tutto sul telefono: nessuna chiave, nessun servizio in rete, funziona uguale senza campo. È un riconoscitore di frasi italiane a regole: le parole che lo attivano sono in `config` e si possono cambiare per ogni utente.
- Se non capisce: lo dice in breve e propone 3 frasi da toccare. Mai un errore. Se manca un dato (per quando?), fa una sola domanda.
- Le frasi lasciate in "Da sistemare" si passano all'assistente con un tocco.
- Ogni azione dell'assistente è anche raggiungibile con i tasti.

Frasi che capisce oggi (test in `tests/unit/assistant-bot.test.ts` e `assistant-interview.test.ts`): "cosa ho oggi / domani / giovedì", "cerca/apri cliente Rossi", "chiama Rossi", "portami da Esposito", "preventivi in attesa", "lavori pronti senza data", "cosa c'è da sistemare", "certificati da chiedere", "nuovo cliente Mario Rossi 333…", "ricordami di … domani alle 9", "fissa un sopralluogo da Rossi giovedì alle 9", "aggiungi misura finestra 120 per 145 al cliente Rossi", "cosa sai fare", "calcola i vetri per finestra 120 per 145, due ante", "ho pagato 85 euro di gasolio", "ieri ho speso 42,50 di viti e silicone in contanti per il lavoro Gallo", "ho preso i pannelli da Profili Emilia con il DDT 7731", "è arrivata la fattura di Profili Emilia, 340 euro", "Gallo mi ha dato 1.200 euro di acconto con bonifico", "quanto ho speso questo mese", "cosa aspetta la fattura", "da Gallo porta il piede di porco", "cosa devo portare domani".

Esempi da coprire nelle milestone successive (alcuni già funzionano):
- "Segna che domani alle nove vado da Esposito per le misure del portoncino." → evento sopralluogo + cliente cercato/creato.
- "Ricordami venerdì di richiamare la signora Russo per il preventivo." → promemoria.
- "Misure cucina Rossi: finestra due ante, larghezza milleduecento, altezza millequattrocentocinquanta, vetro basso emissivo." → voce di scheda misure con 1.200 × 1.450 mm.
- "Quanto avevo chiesto a Bianchi per la veranda?" → lettura preventivo.
- "Manda a Cristal Sud la richiesta prezzi per il lavoro Rossi." → anteprima messaggio + conferma + WhatsApp/email.
- "Il preventivo De Luca è accettato." → cambio stato + proposta di creare il lavoro.
- "Cosa ho domani?" → elenco letto ad alta voce.
- "Portami dal cliente delle tre." → Maps.
- "Fai il preventivo per Rossi con quello che mi ha detto Cristal Sud più la manodopera." → bozza preventivo da confermare.
- "Mi serve la certificazione dei vetri del DDT 3776." → flusso certificazioni.

### 4.3 Clienti
Nome, telefono (uno o più), indirizzo dei lavori (anche diverso da quello di residenza), note, storico
(preventivi, lavori, documenti, appuntamenti). Azioni: Chiama · WhatsApp · Naviga · Nuovo preventivo.
Creazione anche importando un contatto della rubrica (L2, solo se non aggiunge peso nativo rilevante).

### 4.4 Preventivi
1. **Scheda misure**: righe con tipo prodotto (dal vocabolario del profilo), quantità, larghezza × altezza (mm interi), apertura, materiale/colore, vetro, accessori, note; foto opzionali.
2. **Richiesta fornitore**: testo + PDF semplice dalla scheda, scelta del fornitore (lista in config), invio con WhatsApp/email, stato "in attesa prezzi" + promemoria.
3. **Preventivo**: voci con prezzo materiale (dal fornitore), manodopera secondo la modalità configurata (`a corpo`, `a pezzo`, `a ora`, `percentuale sul materiale`, oppure manuale: default **manuale** finché non è chiaro come fa), sconto, IVA dalla lista configurata, totale. Importi in centesimi interi.
   **Come lo fa lui (intervista 19/12/2026)**: infissi **al metro quadro** per tipo (`pricing.prezziMq`, taglio termico 400 €/m², materiale e posa compresi, IVA esclusa) + **sovrapprezzi** (`pricing.sovrapprezzi`: color legno e altri, al m², al pezzo o in percentuale) + **voci fisse** al pezzo (`pricing.vociFisse`: cassonetto, motore, tapparella, serratura, cancellata, smaltimento). Un prezzo ancora `null` non si inventa: l'app lo fa scrivere. Il preventivo si fa **dal cliente**, in un minuto, e parte su WhatsApp prima di andarsene. Motore: `src/lib/calc/prezzo.ts` (già fatto, con test).
4. Stati: **da preparare → inviato → accettato / rifiutato**. Duplica. Accettato → "Creo il lavoro?".
5. PDF: modello grafico di Nicola (`templates/preventivo/`), compilato in automatico, condiviso con WhatsApp. Numerazione configurabile (`AAAA-NNN` di default).
L'app non decide le aliquote né le agevolazioni fiscali: offre la lista che ha impostato chi la configura.

### 4.5 Lavori (commesse)
Cliente, tipo di intervento, indirizzo di posa, misure (dalla scheda), materiali, preventivo collegato,
stato (**da iniziare / in lavorazione / pronto per la posa / completato**), data lavorazione, data posa,
note, foto, documenti, certificazioni. Vista a 4 gruppi, una lista per gruppo (niente kanban trascinabile:
troppo fine per le dita). Cambio stato con un tasto o a voce.
**Da portare**: per ogni lavoro una lista di attrezzi e pezzi da portare la prossima volta ("da Gallo porta il piede di porco"). Si spunta con un tocco; in Oggi compare per gli appuntamenti e le pose del giorno. **Soldi del lavoro**: incassato, speso, quanto resta (da §4.12).

### 4.6 Agenda
Tipi: sopralluogo, appuntamento, posa, consegna, richiamo cliente, scadenza, cosa da fare. Vista "lista
per giorno" (non griglia mensile). Notifiche locali. "Aggiungi al calendario Google" apre il calendario
di sistema con i dati precompilati (nessun accesso all'account Google).

### 4.7 Archivio
Tipi: preventivo, fattura, DDT, ordine, scheda tecnica, certificazione, documento cliente, foto. Ingresso:
fotocamera, galleria, **"Condividi con GI4NNY"** da WhatsApp/email/Drive. Numero, data,
fornitore, importi li scrive lui guardando la foto (nessuna lettura automatica in rete); l'app propone a quale lavoro collegarlo (conferma sempre). Ricerca per numero DDT/fattura,
cliente, fornitore, testo.

### 4.8 Certificazioni vetri
Vedi `docs/CERTIFICATES.md`. Regole fisse: mai aggirare login o CAPTCHA, credenziali mai in chiaro,
nessun download doppio, controllo di corrispondenza DDT ↔ certificato ↔ lavoro, segnalazione chiara
quando non si trova o i dati non tornano, verifica umana prima dell'archiviazione definitiva.

### 4.9 Riepilogo commercialista (L2)
Per lavoro o per mese: cliente, dati fiscali del cliente se presenti, descrizione lavori, importi, acconti,
date. Testo pronto per WhatsApp + PDF. Formato da concordare con il commercialista (OPEN-QUESTIONS).

### 4.10 Personalizzazione (per ogni utente)
Tutto ciò che cambia da persona a persona sta in `config/`: nome utente, nome e voce dell'assistente,
mestiere e vocabolario, fornitori, tipi di intervento, stati, unità, IVA, modalità manodopera, regole dei
promemoria, moduli attivi, colori, dimensione testo, modello PDF, parole che l'assistente capisce. Prima apertura:
procedura guidata in 4 passi (nome · mestiere · blocco impronta · presentazione dell'assistente). Nessuna chiave. Esporta/importa
la configurazione come file.

### 4.11 Calcolo vetri (sviluppo)
Dalle misure esterne del telaio alle misure di ante e vetri, come la fa il papà con la calcolatrice:
- **Larghezza**: luce interna = larghezza − spessore telaio × 2 → ante = luce + battuta (12 mm) − aria centrale (7 mm per ogni giunta), diviso per il numero di ante → vetro = anta − spessore anta × 2 − aria del vetro (10 mm).
- **Altezza**: luce interna = altezza − traverso sopra − traverso sotto (diversi) → anta = luce + battuta (12 mm) → vetro = anta − anta sopra − anta sotto − aria del vetro (10 mm).
- Regole e spessori per profilo in `config.glassCalc` (si cambiano senza toccare il codice). Il profilo di esempio è segnato "da verificare" e l'app lo dice in giallo finché non ci sono gli spessori veri.
- Schermata con il risultato grande e **ogni passaggio** scritto ("1.200 − 50 − 50 = 1.100"), tasto "Copia per il vetraio". A voce risponde subito (è un calcolo, non scrive niente).
- Da confermare con il papà: OPEN-QUESTIONS Q23–Q26. Motore: `src/lib/calc/vetri.ts` (test con il conto fatto a mano).

### 4.12 Conti (entrate e uscite)
- Si segnano **a voce**: "ho pagato 85 euro di gasolio", "Rossi mi ha dato 1.200 con bonifico". Scheda di conferma come sempre.
- **Voci** in config (`ledger.vociUscita`, `ledger.vociEntrata`), parole che le riconoscono in `ledger.alias` (gasolio → Carburante, viti → Ferramenta…).
- **DDT prima, fattura dopo**: "ho preso i pannelli da Profili Emilia con il DDT 7731" segna l'acquisto **senza importo**, in "Aspettano la fattura". "È arrivata la fattura di Profili Emilia, 340 euro" mette l'importo su quell'acquisto.
- Schermata **Conti**: incassato, speso, quanto resta per oggi / settimana / mese / anno, per voce, elenco; sotto, gli acquisti che aspettano la fattura. In Oggi una riga "Conti" con quanto resta questo mese. In ogni lavoro quanto ha reso.
- Importi salvati come li dice (IVA compresa) finché non si decide diversamente (Q28). Partenza da gennaio 2027 (`ledger.startDate`).
- **Non è contabilità**: niente fatture elettroniche, niente IVA da versare. A fine mese esporta per il commercialista (M13).

### 4.13 Listini dei fornitori
- L'app resta **senza rete** (D19). I prezzi dei fornitori entrano **importando il listino** (PDF/Excel/CSV scaricato da Nicola o dal papà) o scrivendoli in config. Nessuna lettura automatica dei siti (fragile, e i dati uscirebbero dal telefono): se un giorno servisse, è una decisione da prendere con Nicola (CLAUDE.md, nuovo host).
- Servono: nomi dei fornitori e se danno listini scaricabili (Q30).

## 5. Non obiettivi
- Non è un gestionale aziendale, né un software di fatturazione elettronica (le fatture restano al commercialista). I Conti (§4.12) sono un controllo per lui, non la contabilità.
- Niente collegamento alla banca: le entrate e le uscite le dice lui.
- Nessun server, nessun account, nessuna sincronizzazione multi-dispositivo nella prima versione.
- Nessun grafico o statistica nella home.
- Niente iOS per ora (il codice non deve impedirlo, ma non si testa).

## 6. Come capiamo se funziona
- Una nota o un promemoria a voce: ≤ 10 secondi dal tocco del microfono al salvataggio confermato.
- Un preventivo da scheda misure a PDF inviato: ≤ 5 minuti (oggi: misurato con Nicola alla prima prova).
- Dopo 2 settimane d'uso il padre lo apre senza che glielo si ricordi (chiedere a Nicola).
- Zero dati persi tra un aggiornamento e l'altro dell'app.
