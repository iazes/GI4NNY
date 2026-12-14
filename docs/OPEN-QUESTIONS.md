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
| Q5 | Come calcola la manodopera: a corpo, a pezzo, a ora, a metro, percentuale sul materiale? | manuale (scrive lui l'importo) |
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

Le 20 domande dirette preparate per l'intervista al padre sono nella chat "App gestionale per artigiano
infissi" (14/12/2026): le risposte aggiornano questa tabella.
