# GI4NNY — Milestones

One milestone = one focused session for Sonnet 5.5 (effort medium). Do them **in order**. Each task
lists the doc sections to read; read nothing else unless blocked. "Done" = every acceptance box true +
the gate in `CLAUDE.md` passes + `docs/PROGRESS.md` updated.

Session plan (the kickoff prompt says which range to run):
- **Session A**: M0 → M2 (scaffold, CI, design system, security). Result: an APK that opens, locks, onboards.
- **Session B**: M3 → M5 (data, voice, local bot). Result: notes, reminders, search by voice, all offline.
- **Session C**: M6 → M7 (clients, agenda, measures, quotes, PDF). Result: first version for the father (Livello 1 core).
- **Session D**: M8 → M9 (lavori, archive, certificates base).
- **Session E**: M10 → M11 (Android assistant integration, commercialista, backup, polish, release).

**Re-planned 2026-12-24 after the interview with the father (SPEC §1, §4.11–§4.13).** The engines, the bot
intents and first screens for glass sizes, ledger and to-bring list are done (PROGRESS log). Priority order
for what is left: **M4 voice → M12 vetri (with the real profiles) → M7 preventivo al m² → M13 conti (live
from January 2027) → M6 → M8 → M14 listini → M9 → M10 → M11.** Before M7: split screens into lazy
chunks (initial JS is 81 KB of 90).

---

## M0 — Scaffold, tooling, CI  ·  read: ARCHITECTURE §2 §3 §12 §14, SECURITY §Signing
- [ ] Vite + Svelte 5 + TS project at repo root (`npm create vite@latest . -- --template svelte-ts`, then align versions with ARCHITECTURE §2). `.nvmrc` = 24.
- [ ] Scripts: `dev`, `build`, `preview`, `check` (svelte-check + tsc --noEmit), `test` (vitest run), `e2e` (playwright), `size` (`node scripts/check-size.mjs`), `cap:sync`.
- [ ] Capacitor 8: `npx cap init "GI4NNY" app.gi4nny --web-dir dist`, `npx cap add android`. `capacitor.config.ts` with `CapacitorHttp.enabled = true`, `android.allowMixedContent = false`.
- [ ] Release build config: minify + shrinkResources, ABI split (arm64-v8a + universal), signing from env vars `GI4NNY_KEYSTORE_PATH`, `GI4NNY_KEYSTORE_PASSWORD`, `GI4NNY_KEY_ALIAS`, `GI4NNY_KEY_PASSWORD`.
- [ ] `scripts/check-size.mjs`: gzip sizes of initial JS/CSS + dist total excl. lazy chunks; optional `--apk <path>`; fails over budget; prints a table.
- [ ] `.github/workflows/android.yml` already exists: make it pass (adjust only what the scaffold requires).
- [ ] Signing: generate the keystore **once** (`keytool -genkeypair -v -keystore gi4nny-release.jks -alias gi4nny -keyalg RSA -keysize 4096 -validity 36500`) **outside the repo**; ask Nicola before `gh secret set` (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`). Tell him to save the `.jks` + passwords in his password manager. If he is not available: CI builds an unsigned release + debug and PROGRESS.md says signing is pending.
- [ ] Vitest + Playwright configured (viewport/locale/timezone per ARCHITECTURE §13). One smoke test each.
**Accept**: CI green on `main`; APK artifact downloadable; size table printed; `npm run check/test/build/size/e2e` pass locally.

## M1 — Design system and app shell  ·  read: DESIGN.md (all), PRODUCT.md, `.claude/skills/gi4nny-design`
- [ ] Load `gi4nny-design` router. Run `impeccable` `shape` for the shell (platform android, mode Operate), then build.
- [ ] `src/styles/tokens.css` from DESIGN.md tokens (light + dark via `prefers-color-scheme` + manual override), `base.css` with the `mobile-native` checklist applied.
- [ ] UI components from ARCHITECTURE §3 `ui/`, each with all states (default/pressed/disabled/loading/error). `Icon.svelte` with an inlined SVG map built from `better-icons` (Lucide only + simple-icons for WhatsApp/Maps).
- [ ] Hash router, TabBar (Oggi · Clienti · Lavori · Agenda · Archivio), MicButton floating bottom-right above the TabBar, TopBar with back. Android back button via `@capacitor/app` (`backButton`): closes sheet → goes back → on Oggi asks nothing, minimizes.
- [ ] `src/lib/i18n/it.ts` with all strings; no string literals in components (lint check: `rg` in `check` script for quotes in markup is enough).
- [ ] All screens exist with **demo data** from `scripts/make-demo-data.mjs` (realistic Italian names/addresses, long ones included) through the memory adapter; empty/loading/error/offline states visible via `?state=` in dev.
- [ ] Playwright screenshots of every screen light/dark. Run `impeccable critique` + `audit.native` on them, `break-ui` on Clienti and Preventivo. Fix. Re-shoot once.
**Accept**: screenshots in `.artifacts/screens/`; all hard rules in `gi4nny-design` met (list them in PROGRESS.md with ✓); initial JS ≤ 90 KB gz.

## M2 — Security, config, onboarding  ·  read: SECURITY (all), ARCHITECTURE §5 §8, SPEC §4.10
- [ ] Config loader/validator (`src/lib/config/*`) + `config/profiles/infissi.json` + `generico.json`; unit tests for validation errors (Italian messages).
- [ ] `native/secure.ts` (secure storage wrapper + web fallback for dev), `native/lock.ts` (biometric + device credential, re-lock after `config.security.relockAfterMinutes` in background, `Lock` screen with big "Sblocca").
- [ ] `FLAG_SECURE` toggle in `MainActivity.kt` driven by config (default on).
- [ ] CSP meta in `index.html`: `default-src 'self'; connect-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'none'`. Verify the built app has no inline scripts that break it.
- [ ] Manifest hardening from ARCHITECTURE §8 (allowBackup false, cleartext off, network security config).
- [ ] Onboarding 4 steps (SPEC §4.10, changed 2026-12-14: no AI key step): nome · mestiere (profile) · blocco (enable biometric; if the device has no lock, explain and allow a 6-digit app PIN stored as PBKDF2 hash) · prova voce (the last step now presents the assistant; the voice test joins it at M4).
- [ ] Impostazioni screen: common fields + "Avanzate" (export/import config JSON). (AI usage and model removed 2026-12-14.)
**Accept**: fresh install → onboarding → lock works on device (manual check list in PROGRESS.md); PIN hash never appears in Preferences, logs or the JSON store (unit test greps the serialized config); CI green.

## M3 — Data layer  ·  read: ARCHITECTURE §4
- [x] `models.ts`, `store.svelte.ts` (runes; typed CRUD; soft delete; `searchText`), `queries.ts` (oggi, in attesa, senza posa, agenda range, search), `migrations.ts`.
- [x] `persist/crypto.ts` (AES-GCM, key from secure storage), `encrypted-file.ts` (atomic write + rotation + recovery), `indexeddb.ts`, `memory.ts`. Adapter chosen by platform.
- [x] `format/money.ts`, `format/measure.ts`, `format/date.ts` with exhaustive tests (it-IT: "€ 1.234,50", "1.200 × 1.450 mm", input "120 cm" → 1200 mm, "1,2 m" → 1200).
- [x] Replace demo memory data with the real store (demo data only via Settings → "Carica dati di prova" in dev builds).
**Accept**: tests cover round-trip encrypt/decrypt, corrupted file recovery, migration v1→v2 fixture, 5 000-record load < 300 ms in Node; app restarts keep data on device (manual).

## M4 — Voice (on-device only)  ·  read: ARCHITECTURE §7, DESIGN.md §5 Assistente
- [x] Wire `src/lib/native/speech.ts` to `@capgo/capacitor-speech-recognition` on Android (it-IT, partial results, **offline recognizer only**: check the `.d.ts`; if offline cannot be forced, record it in DECISIONS and keep the keyboard as the default).
- [x] Native TTS (`@capacitor-community/text-to-speech`, it-IT, rate from config); stop on mic press.
- [x] Permission rationale screen, MicButton states (idle/listening/thinking/speaking/error), live transcript in the assistant sheet, haptics, keyboard always available.
- [x] `?mockstt=` query for Playwright (feeds a phrase into `speechInput`).
- [x] Onboarding last step: "prova a dire: cosa ho oggi" with the answer read aloud.
- [x] Mic tap opens the sheet already listening (`assistantUi.show()` starts `listen()` on native).
**Accept**: e2e with mock STT (phrase → bubble → confirm card); on device: "cosa ho domani" transcribed offline (airplane mode) and read back (manual, logged); mic tap → listening ≤ 300 ms (log timing).

## M5 — Local bot, complete  ·  read: ARCHITECTURE §6, SPEC §4.2, DESIGN.md §4 ConfirmCard
Already done on 2026-12-14 (before M3): normalization, numbers, dates, vocabulary in config, 13 intents, confirm card in the conversation, fallback chips, in-memory writes. Left for M5:
- [ ] Writes go through the real store (M3) and survive a restart.
- [ ] Phrase set ≥ 60 cases in `tests/unit/assistant-bot.test.ts`: SPEC §4.2 examples, dialect-ish phrasing, numbers in words, misheard names, missing day/time.
- [ ] New intents as their modules arrive: segna fatto, sposta appuntamento, nota libera, stato preventivo ("Bianchi ha accettato"), cambia stato lavoro, leggi preventivo ("quanto avevo chiesto a Bianchi").
- [ ] Unknown phrases are offered to "Da sistemare" (one tap, never silently).
- [ ] Polish `phrases.it.ts` with `humanizer` + `no-ai-slop` (Detect job), Italian.
- [ ] Settings → "Parole dell'assistente": show the vocabulary per intent and let the user add a phrase (writes `assistant.vocabulary`).
**Accept**: phrase tests pass; no write without Conferma (test); airplane mode → every intent works the same.

## M6 — Clienti, Agenda, Oggi, promemoria  ·  read: SPEC §4.1 §4.3 §4.6, ARCHITECTURE §10
- [ ] Cliente list/detail with actions (Chiama, WhatsApp, Naviga, Nuovo preventivo), history.
- [ ] Agenda day-list, event editor, local notifications, "Aggiungi al calendario" intent.
- [ ] Oggi composed from queries; rules engine + scheduling; morning briefing (notification + read aloud on tap if enabled).
- [ ] Assistant intents for these modules complete.
**Accept**: e2e for create client → event → appears in Oggi; rules unit tests; notification fires on device (manual).

## M7 — Scheda misure, richiesta fornitore, preventivo, PDF  ·  read: SPEC §4.4, ARCHITECTURE §9, `templates/preventivo/README.md`
- [ ] SchedaMisure screen (MeasureField with big digits, unit shown, voice per row), photos per row.
- [ ] Richiesta fornitore: text + simple PDF, send via WhatsApp/email intent, state + reminder.
- [x] Preventivo: voci, sconto, IVA list, totals (cents), stati, duplica, numero progressivo, "Crea lavoro" on accept. (Manodopera modes other than `inclusa` still to do if he needs them.)
- [x] Price engine as the father does it: per m² by type + surcharges + fixed items, prices `null` = typed by hand (`src/lib/calc/prezzo.ts`, tests).
- [x] Quote at the client's in one minute (by touch; the voice phrase is left): rows from the measure sheet priced per m² (`pricing`), fixed items (cassonetti, motori, tapparelle…) added with a tap, missing prices asked inline, PDF shared on WhatsApp before leaving. Voice: "preventivo per Rossi: sei finestre taglio termico come la scheda, sei cassonetti, sei motori".
- [x] PDF engine lazy chunk with a built-in layout (D45); share PDF. Template + `#/dev/pdf` page wait for Nicola's design.
- [ ] Assistant intents for the module ("misure" already exists); phrase set extended (+10).
**Accept**: unit tests for totals/rounding (VAT on discounted total, cents rounding half-up), PDF generated in e2e (non-empty, correct number of pages for 30 rows); initial JS budget unchanged (PDF is lazy); first APK handed to Nicola for the father → write "Livello 1 consegnato" in PROGRESS.md.

## M8 — Lavori and Archivio  ·  read: SPEC §4.5 §4.7, ARCHITECTURE §8 (ShareIn) §4
- [ ] Lavori grouped by the 4 states, detail with photos/docs/measures/quote, state change by tap or voice.
- [ ] Archivio: camera, gallery, `ShareInPlugin` ("Condividi con GI4NNY" for PDF/images), search by number/client/supplier/text.
- [x] To-bring list per job (bot "da Gallo porta il piede di porco", tick on the job screen, shown in Oggi) and money per job (from M13 data).
- [ ] Manual document entry (D21): photo/PDF attached, tipo/numero/data/fornitore typed (the `Documento` screen already has number and date) → `match.ts` proposes lavoro/cliente from the typed numbers → confirm. Unfinished documents stay in "Da sistemare".
**Accept**: share a PDF from Files/WhatsApp into the app on device (manual); match unit tests; nothing linked without confirmation.

## M9 — Certificazioni vetri (Livello 1 base)  ·  read: `docs/CERTIFICATES.md` (all), SECURITY §Portali
- [ ] Certificazioni screen per lavoro and global list with states and log.
- [ ] "Richiedi" flow: from DDT/fattura/ordine number (typed or dictated) → choose method: **email to supplier** (prefilled from config template) or **portale** (opens the portal in `PortalActivity`, user logs in, app shows the numbers to search with copy buttons; captures downloaded PDF via `DownloadListener`). No JS automation yet.
- [ ] On PDF received/shared: user types the numbers, match against DDT/lavoro, show mismatches, user verifies, archive. Duplicate check by sha256 + numero.
- [ ] L2 automation (JS fill/click in the portal) only if OPEN-QUESTIONS Q1–Q3 are answered "yes": then follow CERTIFICATES §Automazione.
**Accept**: full manual-assisted flow works on device with a sample PDF; mismatch and not-found states covered by tests; log entries written.

## M10 — Android assistant integration  ·  read: ARCHITECTURE §8
- [ ] `AssistActivity` (ACTION_ASSIST) → opens directly listening; instructions screen "Imposta GI4NNY come assistente" (opens the system default-apps settings).
- [ ] Static shortcuts (Parla, Nuova nota), `LaunchIntentPlugin`, deep links.
- [ ] `MicWidget` 1×1.
**Accept**: long-press home/power launches GI4NNY listening once set as default assistant (manual on the father's phone model, logged); APK size within budget.

## M11 — Commercialista, backup, polish, release  ·  read: SPEC §4.9, ARCHITECTURE §4 Backup, SECURITY
- [ ] Riepilogo commercialista (text + PDF), format from OPEN-QUESTIONS answer or a neutral default.
- [ ] Encrypted backup export/import (+ monthly reminder); restore tested on a second install.
- [ ] Full pass: `impeccable polish` + `harden`, `review-animations`, `remove-animations`, `interrupt-ui`, `fix-layout-shift`, `no-ai-slop` Detect on all strings, `break-ui` on every list screen.
- [ ] Tag `v1.0.0` → Release with signed APK. README "Come installare sul telefono" verified.
**Accept**: restore from backup reproduces all data and files; release APK ≤ 8 MB; PROGRESS.md has the manual device checklist all ✓.

## M12 — Calcolo vetri, with the real profiles  ·  read: SPEC §4.11, `src/lib/calc/vetri.ts`
Done on 2026-12-24: engine with steps, config `glassCalc`, bot intent, screen `#/vetri`, warning for placeholder profiles.
- [ ] Answers to OPEN-QUESTIONS Q23–Q26 written in config and tests (division by sashes, glass gap total or per side, same rules for every profile, real thicknesses of his profiles).
- [x] Settings → "Profili e regole vetri" (`#/profili-vetri`): rules and profile thicknesses edited on screen (writes `glassCalc`), validated.
- [x] Measure sheet → "Ordine vetri": every row worked out (sashes read from the opening), equal sizes summed, text copied for WhatsApp; rows that do not work are reported.
- [ ] Sliding and fixed windows if he uses different rules for them (ask first).
**Accept**: the father checks 3 real windows against his calculator and the numbers match (log in PROGRESS); tests carry those 3 cases.

## M13 — Conti, live from January 2027  ·  read: SPEC §4.12, `src/lib/calc/conti.ts`
Done on 2026-12-24: model `Movimento` (schema v2), voice intents (spesa, incasso, DDT then fattura, totals), screen `#/conti`, row in Oggi, money per job.
- [x] Edit and delete a movement on screen (delete = soft delete with "Annulla" in the snackbar).
- [x] Write a movement by hand too (amount, voce from the list, date), for when he cannot talk.
- [ ] Answers to Q27–Q29 (VAT shown apart or not, categories, payment methods, money still to collect from accepted quotes).
- [x] "Da incassare": accepted quotes minus income linked to their job.
- [x] Month export for the commercialista: CSV (semicolons, decimal comma) through the share sheet. PDF later if he asks shared on WhatsApp/email.
- [ ] Optional reminder at 19:00 "Hai spese da segnare?" (config, off by default).
**Accept**: a week of real use by the father with no lost movement (log); export opens in Excel/Sheets.

## M14 — Listini dei fornitori (offline)  ·  read: SPEC §4.13
- [ ] Answer to Q30 (which suppliers, which file formats).
- [ ] Import a price list file (CSV/XLSX first; PDF only if the supplier has no other format) into a local table `listini` (schema bump + migration).
- [ ] Price lookup in the quote: by code or by words, with the date of the price list shown.
**Accept**: one real supplier list imported and used in a quote; no network call (CSP unchanged).

