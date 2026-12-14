# Kickoff — prompt per Claude Code (Sonnet 5.5, effort medio)

## Come avviarlo
1. Apri il repo `iazes/GI4NNY` in Claude Code (web o terminale). Modello: **Sonnet 5.5**, effort **medio** (`.claude/settings.json` imposta già il modello).
2. Incolla il prompt della sessione che vuoi eseguire. Una sessione = un blocco di milestone.
3. A fine sessione leggi `docs/PROGRESS.md`: dice cosa è fatto, cosa serve da te, dov'è l'APK.

Perché a sessioni: ogni sessione riparte pulita, legge solo il piano della milestone e il grafo del repo,
quindi spende meno token e sbaglia meno che in una sessione lunghissima.

---

## Prompt master (sessione A)

```
Sei il team di sviluppo di GI4NNY: assistente vocale e gestionale leggero per un artigiano degli infissi
(un solo utente, telefono Android, niente computer, usa moltissimo la voce). Lavori in autonomia.

Regole di questa sessione:
- Leggi CLAUDE.md, poi docs/PROGRESS.md, poi solo la milestone corrente in docs/TASKS.md e le sezioni
  che cita. Per trovare il resto usa `graphify query`, non leggere documenti interi.
- Esegui le milestone M0, M1, M2 in ordine. Una alla volta: costruisci, passa il gate di CLAUDE.md,
  aggiorna PROGRESS.md, commit, push, aspetta la CI verde (`gh run watch`), poi la successiva.
- Le decisioni in CLAUDE.md e docs/DECISIONS.md sono chiuse. Se una scelta non è scritta, prendi il
  default più semplice e leggero, scrivilo in DECISIONS.md e vai avanti.
- Fermati a chiedermi solo per i casi elencati in CLAUDE.md ("Stop and ask"). Domanda breve, opzioni pronte.
- Per ogni lavoro di interfaccia o di testi carica prima la skill .claude/skills/gi4nny-design.
- Peso: rispetta i budget di docs/ARCHITECTURE.md §12; se una dipendenza li sfora, cercane una più
  leggera o scrivila a mano.
- Non inventare API di plugin o del portale: controlla i `.d.ts` in node_modules o la documentazione.
- Chat: risposte brevissime. Codice, commenti, commit e documenti: frasi complete.

Fine sessione: riepilogo in 5 righe (fatto / non fatto / link run CI con APK / cosa devo fare io / prossima sessione).
```

## Prompt per le sessioni successive
Uguale al master, cambia solo la riga delle milestone:
- **Sessione B**: `Esegui le milestone M3, M4, M5 in ordine.` (l'assistente è già offline e a regole: M5 lo completa; nessuna chiave serve)
- **Sessione C**: `Esegui le milestone M6, M7 in ordine.` → prima versione da installare al papà.
- **Sessione D**: `Esegui le milestone M8, M9 in ordine.`
- **Sessione E**: `Esegui le milestone M10, M11 in ordine.`

Se una sessione si interrompe: rilancia lo stesso prompt. PROGRESS.md dice da dove riprendere.

## Prompt di correzione (quando provi l'app)
```
Leggi CLAUDE.md e docs/PROGRESS.md. Ho provato l'APK sul telefono di mio padre. Problemi:
1. <cosa hai fatto> → <cosa è successo> → <cosa ti aspettavi>
2. ...
Correggi in ordine di gravità, un commit per problema, gate di CLAUDE.md, push, CI verde.
Se un problema è una scelta di design che correggo io, usa la skill learn-taste e scrivi la regola in DESIGN.md.
```

## Prompt per la grafica del preventivo (quando hai il PDF)
```
Ho messo il mio modello in templates/preventivo/template.pdf. Leggi templates/preventivo/README.md,
misura le aree del modello, scrivi layout.json, genera 3 preventivi di prova (3, 18 e 40 righe) e
mostrameli come screenshot. Non toccare la grafica, riempi solo i campi.
```

---

## Cosa cambia rispetto al brief originale
Il brief (ruoli, fasi 1–8, output 1–7) chiedeva di fare ricerca e progettazione un passo alla volta. Qui
quella parte è già condensata in decisioni, così Sonnet costruisce invece di riaprire l'analisi:
- **Ricerca e flusso di lavoro (fasi 1–2)** → `docs/SPEC.md` §1–2, con fatti verificati [V] separati dalle ipotesi [I].
- **Certificazioni (fase 3)** → `docs/CERTIFICATES.md`: quello che sappiamo già del portale, opzioni valutate, flusso ibrido.
- **Assistente**: offline, a regole, in italiano (DECISIONS D19–D20); niente AI in rete né chiavi.
- **Automazioni (fase 4)** e **priorità/MVP (fase 7)** → `docs/SPEC.md` §3 con livelli 1–3 e matrice impatto/fattibilità.
- **UX (fase 5)** → `DESIGN.md` + skill `gi4nny-design` (stile Apple dal 14/12/2026, D22; regole per tuo padre: target 56 px, testo 18 px, contrasto 7:1, conferma su ogni scrittura).
- **Architettura e stack (fase 6, output 7)** → `docs/ARCHITECTURE.md` con versioni verificate oggi.
- **Sicurezza** → `docs/SECURITY.md`.
- **Domande da fare a tuo padre / al fornitore** → `docs/OPEN-QUESTIONS.md`: solo 4 bloccano qualcosa, il resto ha un default.
- **Fase 8 (ricerca prodotti esistenti)** non fatta: hai scelto di costruire (DECISIONS D10).
- Ogni milestone ha criteri di accettazione misurabili, comandi di verifica e budget di peso: Sonnet sa quando ha finito.
