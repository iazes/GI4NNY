# GI4NNY — Architecture

Decisions are final unless `docs/DECISIONS.md` says otherwise. Every section is referenced by the
milestones in `docs/TASKS.md`.

## 1. Shape

```
┌──────────────── Android APK (Capacitor 8 shell, minSdk 24, target = Capacitor 8 default) ───────────────┐
│ WebView: Svelte 5 app (src/)                                                                             │
│   screens ── ui components ── i18n/it.ts                                                                 │
│   assistant (LLM tools, confirm protocol, offline parser) ── voice (STT/TTS)                             │
│   store (runes, in memory) ── persist (AES-GCM JSON file) ── config (profile + user overrides)           │
│   pdf (lazy chunk) ── rules (reminders, briefing)                                                        │
│ Native: official/community plugins + small local Kotlin plugins (ShareIn, LaunchIntent, Portal)          │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────┘
        │ HTTPS only, CSP-enforced                         │ intents
        ▼                                                  ▼
  api.anthropic.com (AI)          WhatsApp · Maps · Phone · Calendar · Email · Share sheet
  (+ supplier portal only inside the isolated Portal WebView, L2)
```

No backend. All data on the phone. The only data that leaves the phone: the text/images of an AI
request (minimum needed) and what the user explicitly shares.

## 2. Stack and versions (checked 2026-12-14 with `npm view`)

| Package | Version | Why |
|---|---|---|
| `svelte` | ^5.61 | compiled, tiny runtime, built-in transitions/springs |
| `vite` | ^8.4 | build |
| `@sveltejs/vite-plugin-svelte` | ^7.3 | peer: vite ^8, svelte ^5.46 |
| `typescript` | ~6.0 | **not 7.0**: `svelte-check` 4.8 supports TS ^5, ^6, ^7.1 only |
| `svelte-check` | ^4.8 | typecheck |
| `vitest` | ^5.1 | unit tests |
| `@playwright/test` | ^1.66 | e2e screenshots (mobile viewport) |
| `@capacitor/core`, `@capacitor/cli`, `@capacitor/android` | ^8.7 | **pin major 8** (Capacitor 9 breaks the two `@aparajita` plugins, which depend on ^8). CLI needs Node ≥ 22; use Node 24 (`.nvmrc`). |
| `@capacitor/app` ^8.1, `haptics` ^8.0, `local-notifications` ^8.3, `share` ^8.0, `camera` ^8.2, `filesystem` ^8.1, `preferences` ^8.0, `status-bar` ^8.0, `keyboard` ^8.0 | | official plugins |
| `@capgo/capacitor-speech-recognition` | ^8.6 | on-device STT, partial results; major follows Capacitor |
| `@capacitor-community/text-to-speech` | ^8.0 | native TTS |
| `@aparajita/capacitor-biometric-auth` | ^10.0 | fingerprint/face + device credential fallback |
| `@aparajita/capacitor-secure-storage` | ^8.0 | Android Keystore-backed key/value (AES key, API key) |
| `pdf-lib` | ^1.17 | quote PDF, **lazy-loaded** chunk only |
| `@pdf-lib/fontkit` | ^1.1 | only if the template embeds a custom font; lazy |
| `fflate` | ^0.8 | backup zip, **lazy-loaded** chunk only |

Before installing any native plugin, run `npm view <pkg>@<range> dependencies peerDependencies` and
confirm it accepts Capacitor 8. If a listed plugin fails to build, write the replacement in
`docs/DECISIONS.md` before switching.

Not used, on purpose: SQLite/SQLCipher (+3 MB per ABI), any UI kit, Tailwind, icon fonts, web fonts,
zod (hand-written validators), a router library (hash router ~60 lines), date libraries (Intl + small helpers), ML Kit.

## 3. Repo layout

```
src/
  main.ts  App.svelte  router.ts
  styles/        tokens.css (from DESIGN.md) · base.css
  lib/
    i18n/        it.ts — every UI string, functions for plurals/formatting
    format/      money.ts (cents ⇄ "€ 1.234,50") · measure.ts (mm ⇄ "1.200 × 1.450 mm", cm input) · date.ts (Intl it-IT, "giovedì 18")
    config/      types.ts · defaults.ts · load.ts (profile + overrides + validate) · validate.ts
    store/       models.ts · store.svelte.ts (runes) · queries.ts · migrations.ts · ids.ts
    persist/     adapter.ts (interface) · encrypted-file.ts (native) · indexeddb.ts (web dev) · memory.ts (tests) · crypto.ts · backup.ts
    assistant/   provider.ts (interface) · anthropic.ts · tools/*.ts · registry.ts · session.svelte.ts · confirm.ts · offline-parser.ts · prompt.ts · usage.ts
    voice/       stt.ts · tts.ts (web fallback: Web Speech API for dev only)
    native/      lock.ts · secure.ts · intents.ts (tel/wa/maps/calendar/mailto) · notify.ts · share.ts · share-in.ts · launch.ts · portal.ts · haptics.ts
    rules/       reminders.ts (preventivi in attesa, lavori senza posa, richiami) · briefing.ts
    pdf/         engine.ts (dynamic import) · layout.ts (types) · supplier-request.ts · quote.ts · summary.ts
    docs/        extract.ts (AI vision → DocMeta) · match.ts (DDT/fattura ↔ lavoro ↔ certificato)
  ui/            BigButton · IconButton · MicButton · Card · Row · Sheet · ConfirmCard · Snackbar · Field · NumberField · MeasureField · StatusChip · EmptyState · TopBar · TabBar · Icon (inlined SVG map)
  screens/       Lock · Onboarding · Oggi · Assistente · Clienti · Cliente · Lavori · Lavoro · Preventivo · SchedaMisure · Agenda · Archivio · Documento · Certificazioni · Impostazioni · DaSistemare
config/
  gi4nny.config.example.json   profiles/infissi.json   profiles/generico.json   prompts/assistant.it.md
  local/ (gitignored: the real config of a user, never committed)
templates/preventivo/  template.pdf · layout.json · README.md
android/   (committed; custom Kotlin in app/src/main/java/app/gi4nny/)
tests/     unit/ · assistant/utterances.it.json · e2e/
scripts/   check-size.mjs · eval-assistant.mjs · make-demo-data.mjs · gen-template-placeholder.mjs
```

App id: `app.gi4nny` (change in `capacitor.config.ts` per user if needed). App name from config.

## 4. Data model (`src/lib/store/models.ts`)

All entities: `id` (ULID-like, `ids.ts`), `createdAt`, `updatedAt` (ISO strings), `deletedAt?` (soft delete,
purged after 30 days). Units: **mm integers** for lengths, **cents integers** for money, VAT in basis
points (2200 = 22%). Never floats for money or measures.

```ts
Cliente      { nome, telefoni: string[], email?, indirizzi: {etichetta, testo, lat?, lng?}[], note?, codiceFiscaleOPIva?, tags: string[] }
Nota         { testo, trascrizioneOriginale?, clienteId?, lavoroId?, fatta: boolean }
Evento       { tipo: 'sopralluogo'|'appuntamento'|'posa'|'consegna'|'richiamo'|'scadenza'|'da_fare', titolo, inizio, fine?, tuttoIlGiorno, clienteId?, lavoroId?, indirizzo?, promemoriaMinuti: number[], fatto }
SchedaMisure { clienteId, titolo, righe: RigaMisura[], foto: FileRef[], note? }
RigaMisura   { prodotto (vocab key), quantita, larghezzaMm, altezzaMm, apertura?, materiale?, colore?, vetro?, accessori: string[], note?, trascrizione? }
RichiestaFornitore { schedaId, fornitoreId, inviataIl?, canale: 'whatsapp'|'email'|'altro', stato: 'bozza'|'inviata'|'risposta_ricevuta', risposta?: {importoCents?, allegati: FileRef[], note?} }
Preventivo   { numero, clienteId, schedaId?, voci: Voce[], manodopera: {modalita, valore}, scontoCents, ivaBp, stato: 'da_preparare'|'inviato'|'accettato'|'rifiutato', inviatoIl?, validoFinoA?, note?, pdf?: FileRef }
Voce         { descrizione, quantita, prezzoUnitarioCents, rigaMisuraId? }
Lavoro       { titolo, clienteId, preventivoId?, tipo, indirizzoPosa?, stato: 'da_iniziare'|'in_lavorazione'|'pronto_posa'|'completato', dataLavorazione?, dataPosa?, materiali: string[], note?, foto: FileRef[] }
Documento    { tipo: 'preventivo'|'fattura'|'ddt'|'ordine'|'scheda_tecnica'|'certificazione'|'doc_cliente'|'foto'|'altro', file: FileRef, numero?, data?, fornitoreId?, clienteId?, lavoroId?, estratto?: DocMeta, verificato: boolean }
Certificazione { ddtNumero?, fatturaNumero?, ordineNumero?, documentoId?, lavoroId?, stato: 'da_richiedere'|'richiesta'|'ricevuta'|'verificata'|'non_trovata'|'discordante', dettagli?: {misure?, composizione?, codiceProdotto?}, log: {quando, cosa, esito}[] }
DaSistemare  { testo, quando, motivo: 'offline'|'non_capito'|'errore' }
Fornitore    (from config, may be edited in app)  { id, nome, categoria, telefono?, whatsapp?, email?, portale?: {url, tipo:'lisec'|'altro'} }
FileRef      { path (relative to app data dir), mime, bytes, sha256 }
```

Indexes are plain `Map`s rebuilt on load (data volume: thousands of records at most). Search: normalized
(lowercase, no accents) substring + token match over a precomputed `searchText` per entity.

### Persistence (`src/lib/persist/`)
- One JSON document `{schemaVersion, data}` → encrypted with **AES-GCM 256** (WebCrypto), random 96-bit IV per write, AAD = `"gi4nny:v" + schemaVersion`.
- Key: 32 random bytes generated at first run, stored via `@aparajita/capacitor-secure-storage` (Keystore). Never in Preferences, never in the JSON.
- File: `Directory.Data/gi4nny/store.enc`. Write = debounce 400 ms → write `store.enc.tmp` → `rename` over `store.enc`. Keep 3 rotating copies `store.enc.1..3` (daily). On load failure, try the copies, then tell the user plainly.
- Blobs (photos, PDFs): `Directory.Data/gi4nny/files/<sha256>.<ext>`, de-duplicated by hash. Not app-encrypted (Android file-based encryption + app sandbox). Documented in SECURITY.md.
- Migrations: `migrations.ts` array of pure functions `vN → vN+1`, unit-tested with fixtures.
- Web dev: same code through `indexeddb.ts` with a fixed dev key (never used on device). Tests: `memory.ts`.
- **Backup**: "Esporta backup" → `gi4nny-AAAA-MM-GG.g4b` = data + blobs zipped (fflate, lazy) → encrypted with a key derived from a passphrase (PBKDF2-SHA256, 600 000 iterations, random salt) → share sheet (Drive, WhatsApp to self, email). "Importa backup" reverses it. Monthly reminder to export.

## 5. Config (`src/lib/config/`)

Load order (later wins): `defaults.ts` → `config/profiles/<profile>.json` (bundled) → user overrides
saved in Preferences (non-secret) → secrets from secure storage (API key). `validate.ts` returns readable
Italian errors; invalid file = keep previous config + snackbar. Settings screen edits the common fields;
"Avanzate" imports/exports the whole JSON. Schema documented in `config/gi4nny.config.example.json`.

## 6. Assistant (`src/lib/assistant/`)

### Provider
```ts
interface LlmProvider {
  send(req: { system: SystemBlock[]; messages: Msg[]; tools: ToolDef[]; maxTokens: number; signal: AbortSignal }): Promise<LlmTurn>
}
```
`anthropic.ts`: `POST https://api.anthropic.com/v1/messages`, headers `x-api-key`, `anthropic-version: 2023-06-01`,
`content-type: application/json`. On device, enable `CapacitorHttp` in `capacitor.config.ts` (native HTTP,
no CORS). In browser dev only: Vite proxy `/anthropic → https://api.anthropic.com` (key from `config/local/dev.json`,
never bundled). Prompt caching: `cache_control: {type: 'ephemeral'}` on the last system block and on the tools.
Timeout 25 s, 1 retry on 429/5xx with backoff, then `DaSistemare`. Model, max tokens, temperature from config.
Check the current API docs (docs.claude.com) for request/response shapes before coding; do not guess fields.

### Turn loop
1. STT final text → `session.send(text)` with: system prompt (`config/prompts/assistant.it.md` + a compact
   context block: today's date/time Europe/Rome, user name, vocabulary, next 5 events, open quotes count).
   **Never send the whole database**: tools fetch what is needed.
2. Model calls tools. Read tools run immediately and return compact JSON (≤ 2 KB, ids + key fields).
3. A **write tool never writes**: it returns `{"status":"needs_confirmation","previewId":…}` and the UI shows
   `ConfirmCard` with the normalized payload. User taps *Conferma* → `confirm.ts` applies it → result goes
   back to the model only if the conversation continues. *Correggi* → re-dictate the field. *Annulla* → nothing.
4. External tools (WhatsApp, call, maps, email, share) also confirm, then fire the intent.
5. Final assistant text → screen + TTS (≤ 2 sentences).
Max 6 tool rounds per user turn. Conversation memory: last 10 turns in RAM, cleared after 10 min idle.

### Tools (`tools/*.ts`, each = JSON schema + handler + `kind`)
| kind | tools |
|---|---|
| read | `oggi`, `cerca` (query, tipo?), `leggi_cliente`, `leggi_preventivo`, `leggi_lavoro`, `agenda` (da, a), `preventivi_in_attesa`, `lavori_senza_posa`, `documenti_lavoro`, `stato_certificazioni` |
| write (confirm) | `crea_nota`, `crea_cliente`, `aggiorna_cliente`, `crea_evento`, `sposta_evento`, `segna_fatto`, `crea_scheda_misure`, `aggiungi_riga_misura`, `crea_preventivo`, `aggiungi_voce`, `cambia_stato_preventivo`, `crea_lavoro_da_preventivo`, `cambia_stato_lavoro`, `collega_documento`, `crea_richiesta_certificazione` |
| external (confirm) | `chiama`, `whatsapp` (numero, testo), `naviga` (indirizzo), `email` (a, oggetto, testo, allegati), `condividi_pdf`, `manda_richiesta_fornitore`, `apri_calendario` |
| generate | `genera_pdf_preventivo`, `riepilogo_commercialista` (L2) |
Tool descriptions in Italian, short, with one example each. Argument names in Italian snake_case.
Numbers in tool args: integers in mm / cents; the model is told to convert ("milleduecento" → 1200, "un metro e venti" → 1200, "78 e mezzo cm" → 785).

### Offline parser (`offline-parser.ts`)
Regex/keyword parser for: *nota*, *ricordami/promemoria + data/ora relativa*, *cerca/trova X*, *cosa ho oggi/domani*.
Italian relative dates ("domani", "dopodomani", "venerdì", "tra due ore", "il 18"). Anything else → `DaSistemare`.
Unit-tested with the utterance set.

### Usage
`usage.ts` counts input/output tokens per month from API responses; Settings shows "Uso AI di questo mese"
and a soft monthly limit from config (warn at 80%, stop AI at 100% unless the user says to continue).

### Eval
`tests/assistant/utterances.it.json`: ≥ 40 utterances with expected tool name + key args. Unit tests run them
against recorded fixtures (no network). `scripts/eval-assistant.mjs` runs them live against the API when
`config/local/dev.json` has a key; prints pass rate. Target ≥ 90% before closing M5.

## 7. Voice (`src/lib/voice/`)
- STT: `@capgo/capacitor-speech-recognition`, language `it-IT`, partial results on, prefer offline when the
  API offers it (check the `.d.ts`). Push-to-talk default; "tocca e parla" with silence timeout as option.
  Permission rationale screen in Italian before the system prompt.
- TTS: `@capacitor-community/text-to-speech`, `it-IT`, rate from config (default 1.0), stop on mic press.
- Haptic tick on start/stop listening. Big visible "Sto ascoltando…" state with live text.
- Errors (no speech, network, no permission, recognizer missing) → plain message + keyboard fallback.

## 8. Native layer (`android/app/src/main/java/app/gi4nny/`)
Commit the `android/` folder. Custom code is small and lives only here:

| File | Purpose |
|---|---|
| `MainActivity.kt` | `registerPlugin(...)` for local plugins; `FLAG_SECURE` when config says so (default on: hides content in Recents/screenshots); forwards launch intents to `LaunchIntentPlugin`. |
| `AssistActivity.kt` | intent-filter `android.intent.action.ASSIST` + `DEFAULT` → trampoline to `MainActivity` with `gi4nny://parla`. Makes GI4NNY selectable as the default digital assistant (long-press). L2. |
| `ShareInPlugin.kt` | receives `ACTION_SEND`/`ACTION_SEND_MULTIPLE` for `application/pdf`, `image/*`; copies content URIs into app cache; emits `shareReceived {files}` to JS. |
| `LaunchIntentPlugin.kt` | emits `launch {action, uri}` so JS can open the mic directly (`gi4nny://parla`, `gi4nny://nota`). |
| `PortalActivity.kt` + `PortalPlugin.kt` | L2, isolated WebView for supplier portals: own cookie store, `DownloadListener` → saves PDF to cache and returns path, `evaluateJavascript` for **filling and clicking only after the user logged in himself**. No credential storage in v1. See `docs/CERTIFICATES.md`. |
| `res/xml/shortcuts.xml` | static shortcuts: "Parla", "Nuova nota" → deep links. |
| `MicWidget.kt` | L2, 1×1 home widget → `gi4nny://parla`. |

Manifest: `android:allowBackup="false"`, `usesCleartextTraffic="false"`, `network_security_config.xml`
(no cleartext; if the supplier portal is HTTP-only, a domain exception only for that host and only used by
`PortalActivity`, documented in SECURITY.md), deep-link scheme `gi4nny`, permissions: `RECORD_AUDIO`,
`POST_NOTIFICATIONS`, `CAMERA`, `USE_BIOMETRIC`, `SCHEDULE_EXACT_ALARM` only if local-notifications needs it on target SDK (check plugin docs), `INTERNET`.
Release build: `minifyEnabled true`, `shrinkResources true`, ABI split producing `arm64-v8a` (main) + universal.

## 9. PDF (`src/lib/pdf/`)
Loaded with `await import('./engine')` only when generating. Quote = Nicola's `template.pdf` (A4 background,
designed in Figma/Illustrator) + `layout.json` placing fields:
```json
{ "page": "A4", "font": {"regular": "Helvetica", "bold": "Helvetica-Bold", "custom": null},
  "fields": { "numero": {"x": 460, "y": 780, "size": 11}, "data": {...}, "cliente.nome": {...}, "cliente.indirizzo": {...} },
  "table": { "x": 40, "y": 600, "width": 515, "rowHeight": 18, "maxRowsFirstPage": 18, "columns": [
      {"key": "descrizione", "width": 300}, {"key": "quantita", "width": 50, "align": "right"},
      {"key": "prezzo", "width": 80, "align": "right"}, {"key": "importo", "width": 85, "align": "right"} ] },
  "totals": { "x": 400, "y": 160, "lines": ["imponibile", "iva", "totale"] },
  "continuationTemplatePage": 2 }
```
Standard fonts cover Italian accents (WinAnsi). Custom font → `@pdf-lib/fontkit`, lazy. Until Nicola delivers
the template, `scripts/gen-template-placeholder.mjs` creates a clean neutral one. Dev screen `#/dev/pdf`
(only in dev builds) renders a sample with live reload of `layout.json` so Nicola can tune coordinates.
Supplier request and commercialista summary use a built-in simple layout (no template).

## 10. Rules and notifications (`src/lib/rules/`)
Pure functions over the store → list of `Promemoria` → scheduled with `@capacitor/local-notifications`
(re-scheduled on app start and after each change; ids stable per rule+entity). Defaults (config):
quote "inviato" > 7 days → remind; lavoro "pronto_posa" without `dataPosa` → remind; richiamo events; morning
briefing at 07:00 (tap opens Oggi and reads it aloud if enabled); monthly backup reminder.

## 11. Security
See `docs/SECURITY.md`. Summary: biometric/device-credential lock on open and after N min in background,
encrypted store, secrets in Keystore, `FLAG_SECURE`, CSP `connect-src 'self' https://api.anthropic.com`,
no analytics, no third-party network calls, no backup to Google, encrypted manual backup.

## 12. Budgets (enforced by `scripts/check-size.mjs` in CI)
| Item | Budget |
|---|---|
| Initial JS (gzip) | ≤ 90 KB |
| Initial CSS (gzip) | ≤ 15 KB |
| Total `dist/` excluding lazy PDF/zip chunks | ≤ 350 KB |
| Release APK arm64-v8a | ≤ 8 MB (target 6) |
| Cold start → Oggi interactive (mid-range phone) | ≤ 2 s (measured manually, logged in PROGRESS.md) |
| Mic tap → listening | ≤ 300 ms |
| Idle RAM (`adb shell dumpsys meminfo app.gi4nny`) | ≤ 150 MB PSS, manual |

## 13. Tests
- Unit (vitest): format/*, config validate, store queries, migrations, crypto round-trip (WebCrypto in Node), offline parser, tools (with memory adapter), rules, pdf layout math.
- Assistant fixtures: utterance set (§6).
- E2E (Playwright, Chromium, viewport 412×915, DPR 2.625, `hasTouch`, `isMobile`, locale it-IT, timezone Europe/Rome): onboarding (web mocks), Oggi with demo data, create client, dictate (mock STT) → confirm card → saved, quote → PDF generated (blob size > 0). Screenshots of every screen in light + dark → `.artifacts/screens/`.
- Native: built in CI only. Manual checklist on a real phone per milestone (PROGRESS.md).

## 14. CI and delivery
`.github/workflows/android.yml`: job `web` (Node 24: `npm ci`, check, test, build, size, e2e) → job `android`
(JDK 21, Android SDK from the runner, `npx cap sync android`, `./gradlew assembleRelease` signed with the
keystore from secrets; without secrets → `assembleDebug` with a **fixed** debug keystore from secrets, or
fail with a clear message). Artifacts: APKs + size report. Tags `v*` → GitHub Release with the APK.
**The signing key must never change**, otherwise Android refuses the update and the only way out is
uninstalling, which deletes the data. Install path for the father: Nicola downloads the APK and sends it
(USB, Drive or WhatsApp); first time only, allow "install unknown apps" for that source.
