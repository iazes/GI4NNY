# GI4NNY

Assistente vocale e gestionale leggero per un artigiano degli infissi, su telefono Android.
Progetto personale, non commerciale. Repository privato.

**Stato**: M0–M2 fatte, assistente offline e nuova grafica pronti (14/12/2026). Vedi `docs/PROGRESS.md`.

## Cosa fa (in breve)
Parli, lui segna: clienti, appuntamenti, promemoria, misure, richieste ai fornitori, preventivi in PDF con
la tua grafica, stato dei lavori, documenti e certificazioni dei vetri. Ogni volta che deve scrivere
qualcosa ti mostra cosa ha capito e aspetta il tuo "Conferma". L'assistente, Gianny, lavora tutto sul
telefono: niente chiavi, niente internet, funziona uguale senza campo.
Dettagli: `docs/SPEC.md`.

## Come si costruisce
L'app la scrive Claude Code con **Sonnet 5.5, effort medio**, a sessioni.
1. Apri questo repo in Claude Code.
2. Incolla il prompt della sessione da `docs/KICKOFF.md` (si parte dalla sessione A).
3. A fine sessione: `docs/PROGRESS.md` dice cosa è fatto e cosa serve da te.

Cosa trova l'agente nel repo:
| File | A cosa serve |
|---|---|
| `CLAUDE.md` | regole di lavoro dell'agente (letto a ogni sessione) |
| `docs/TASKS.md` | milestone M0–M11 con criteri di accettazione |
| `docs/SPEC.md` · `PRODUCT.md` | cosa deve fare l'app e per chi |
| `docs/ARCHITECTURE.md` | stack, versioni, dati, assistente, parte nativa, budget di peso |
| `DESIGN.md` | sistema visivo e schermate (tuo: modificalo quando vuoi) |
| `docs/SECURITY.md` · `docs/CERTIFICATES.md` | protezione dati, certificazioni vetri |
| `docs/DECISIONS.md` · `docs/OPEN-QUESTIONS.md` | scelte fatte, domande per tuo padre e per il fornitore |
| `.claude/skills/` | skill di design incluse (impeccable, taste, Emil Kowalski, make-interfaces-feel-better, better-icons, humanizer, no-ai-slop) + `gi4nny-design` che le smista |
| `graphify-out/` | mappa del repo per far trovare le cose all'agente senza leggere tutto |

## Personalizzare per un altro utente
Tutto quello che cambia da persona a persona è in `config/`:
- `config/gi4nny.config.example.json` — impostazioni (nome, voce, parole che l'assistente capisce in `assistant.vocabulary`, sicurezza, IVA, promemoria, fornitori…).
- `config/profiles/*.json` — parole del mestiere (prodotti, sinonimi, frasi in più per l'assistente). Per un altro mestiere copia `generico.json`.
- `src/lib/assistant/phrases.it.ts` — come risponde l'assistente.
- `templates/preventivo/` — la grafica del preventivo.
- Dati reali (intestazione della ditta, codici cliente dei fornitori): in `config/local/`, che **non** finisce su GitHub.
Gran parte si cambia anche dall'app, in Impostazioni (con esporta/importa della configurazione).

## Installare sul telefono di tuo padre
1. Ogni push su `main` fa partire GitHub Actions: nella run verde scarica l'artifact `gi4nny-apk-…` e prendi il file `…arm64-v8a-release.apk`.
2. Mandalo sul suo telefono (cavo USB, Drive o WhatsApp a te stesso e poi a lui).
3. La prima volta Android chiede di consentire l'installazione da quella app: consentila solo per quella.
4. Gli aggiornamenti si installano sopra senza perdere i dati **solo se firmati sempre con la stessa chiave** (`docs/SECURITY.md` § Signing). Non installare mai sul suo telefono un APK "debug".

## Costi
- GitHub Actions su repo privato: un build Android richiede circa 10 minuti; con i minuti gratuiti mensili del piano Free di solito basta, controlla in Settings → Billing se fai molti push.
- Assistente: nessun costo. Gira sul telefono, senza abbonamenti né chiavi.
