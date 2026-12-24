# Domande aperte

Nicola le fa al padre (meglio di persona, con l'agenda e una scheda tecnica sotto mano) o al fornitore.
Le risposte vanno scritte qui sotto la domanda, con la data. **BLOCKER** = la funzione collegata non si
costruisce finché non c'è la risposta. Le altre hanno un valore predefinito in config: l'app si costruisce
lo stesso e poi si corregge la config.

## BLOCKER
- **Q1 · Cristal Sud** — Le DoP dei vetri del papà sono sul portale? Con quale codice cliente si cercano? Esiste un modo ufficiale per riceverle (email automatica con il DDT, export, API)? *(Blocca solo M9 Livello 2.)*
- **Q2 · Cristal Sud** — Va bene per loro se l'app, dentro l'accesso del papà, compila la ricerca e scarica il PDF al posto suo? *(Blocca solo M9 Livello 2.)*
- **Q3 · Portale** — Il portale funziona anche in `https://`? *(Blocca solo M9 Livello 2.)*
- **Q4 · Firma APK** — Nicola conserva il file della chiave di firma e le password nel suo gestore password? *(Blocca la prima installazione sul telefono del papà, M0/M7.)*

## Con valore predefinito
| # | Domanda | Default in config |
|---|---|---|
| Q5 | Come calcola la manodopera: a corpo, a pezzo, a ora, a metro, percentuale sul materiale? | **risposta 19/12**: al m² tutto compreso (`pricing`); manuale per il resto |
| Q6 | Le misure le dice in cm o in mm? | accetta entrambi, salva in mm, mostra mm |
| Q7 | Quali aliquote IVA usa di solito (chiedere al commercialista)? | 22%, 10% |
| Q8 | Che dati vanno in testa al preventivo (ragione sociale, P.IVA, indirizzo, telefono, IBAN)? | da compilare in `config/local/` |
| Q9 | Numerazione dei preventivi? Validità in giorni? | `AAAA-NNN`, 30 giorni |
| Q10 | Fornitori abituali (vetri, profili, ferramenta, porte), come chiede i prezzi (WhatsApp, email, telefono) e in quanto rispondono? | solo Cristal Sud, WhatsApp, promemoria dopo 3 giorni |
| Q11 | Dopo quanti giorni vuole ricordarsi di un preventivo senza risposta? | 7 |
| Q12 | Modello di telefono, versione Android, spazio libero; ha l'impronta configurata? | Android 10+, impronta sì |
| Q13 | Usa Google Calendar o l'agenda di carta e basta? | agenda dell'app + "Aggiungi al calendario" facoltativo |
| Q14 | Vuole che l'assistente risponda anche a voce? A che ora il riepilogo del mattino? | sì; 07:00 |
| Q15 | Cosa serve esattamente al commercialista e in che formato? | riepilogo per lavoro: cliente, descrizione, importi, acconti, date |
| Q16 | Come vuole essere chiamato dall'assistente? Come si pronuncia "GI4NNY"? | nome dall'onboarding; nome parlato "Gianny" |
| Q17 | Quali messaggi manda sempre uguali a clienti e fornitori? | nessun modello finché non li dice |
| Q18 | Quali lavori fa più spesso (per i modelli di lavorazioni ricorrenti)? | nessun modello |
| Q19 | Cosa non deve assolutamente cambiare nel suo modo di lavorare? | — (da tenere presente in ogni schermata) |
| Q20 | Come chiede le cose a voce? Farsi dire 10 frasi tipiche ("che ho domani", "segnami Rossi"…) e aggiungere quelle che l'assistente non capisce a `assistant.vocabulary`. | vocabolario di base in config |
| Q21 | Le misure "secche" (120, 145) sono centimetri? "Uno e venti" vuol dire 1,20 m? | sì: numero < 400 = cm, decimale < 10 = metri (D23) |
| Q22 | "Alle tre" vuol dire sempre le 15? | sì, da 1 a 6 senza "mattina" è pomeriggio (D23) |

| Q23 | **Vetri**: con due ante, la larghezza (dopo +1,2 e −0,7) si divide per 2? E con tre ante l'aria centrale è due volte 7 mm? | sì, si divide per il numero di ante; 7 mm per ogni giunta |
| Q24 | **Vetri**: il centimetro di aria del vetro è in totale (5 mm per lato) o per ogni lato? | in totale (`ariaVetroPerLato: false`) |
| Q25 | **Vetri**: i valori 12 mm (battuta), 7 mm (centro), 10 mm (aria vetro) valgono per tutti i profili? Cambiano per scorrevoli o fissi? | uguali per tutti |
| Q26 | **Vetri**: spessori veri dei profili che usa (telaio: lato, sopra, sotto; anta: lato, sopra, sotto) | profilo di esempio segnato "da verificare" |
| Q27 | **Prezzi**: elenco dei sovrapprezzi (color legno e altri) e come li conta (al m², al pezzo, in percentuale); prezzi delle voci fisse (cassonetto, motore, tapparella, serratura, cancellata) | prezzo `null` = lo scrive lui ogni volta |
| Q28 | **Conti**: gli importi li ragiona IVA compresa o esclusa? Vuole vedere l'IVA a parte? | salvati come li dice, IVA compresa |
| Q29 | **Conti**: quali voci di spesa usa? Gli serve distinguere contanti / bonifico / assegno? Vuole vedere quanto deve ancora incassare? | Materiali, Vetri, Ferramenta, Carburante, Mezzo, Attrezzi, Smaltimento, Varie; metodi facoltativi; "da incassare" sì (M13) |
| Q30 | **Listini**: nomi delle 2 ditte di profili e della ferramenta; danno listini scaricabili (PDF, Excel)? | nessun listino, prezzi scritti a mano |
| Q31 | **Fatture**: con cosa le fa oggi ("sul coso")? Il programma del commercialista? | l'app non emette fatture, prepara solo i dati |
| Q32 | **Vetri**: arrotonda il mezzo millimetro per difetto (vetro più piccolo) o al più vicino? | per difetto |

Risposte dall'intervista del 19/12/2026: Q5 (manodopera) = **prezzo al m² tutto compreso**, taglio termico 400 €/m² IVA esclusa, più sovrapprezzi (SPEC §4.4). Q10 (fornitori) = 2 ditte di profili, 1–3 di ferramenta, va a ritirare lui (nomi in Q30). Q15 in parte: entrate e uscite per tenere il controllo, il commercialista resta (SPEC §4.12).

Le 20 domande dirette preparate per l'intervista al padre sono nella chat "App gestionale per artigiano
infissi" (14/12/2026): le risposte aggiornano questa tabella.
