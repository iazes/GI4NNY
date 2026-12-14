# GI4NNY — Milestones

One milestone = one focused session for Sonnet 5.5 (effort medium). Do them **in order**. Each task
lists the doc sections to read; read nothing else unless blocked. "Done" = every acceptance box true +
the gate in `CLAUDE.md` passes + `docs/PROGRESS.md` updated.

Session plan (the kickoff prompt says which range to run):
- **Session A**: M0 → M2 (scaffold, CI, design system, security). Result: an APK that opens, locks, onboards.
- **Session B**: M3 → M5 (data, voice, assistant). Result: notes, reminders, search by voice.
- **Session C**: M6 → M7 (clients, agenda, measures, quotes, PDF). Result: first version for the father (Livello 1 core).
- **Session D**: M8 → M9 (lavori, archive, certificates base).
- **Session E**: M10 → M11 (Android assistant integration, commercialista, backup, polish, release).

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
- [ ] CSP meta in `index.html`: `default-src 'self'; connect-src 'self' https://api.anthropic.com; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'none'`. Verify the built app has no inline scripts that break it.
- [ ] Manifest hardening from ARCHITECTURE §8 (allowBackup false, cleartext off, network security config).
- [ ] Onboarding 5 steps (SPEC §4.10): nome · mestiere (profile) · chiave AI (optional, can skip; test call button) · blocco (enable biometric; if the device has no lock, explain and allow a 6-digit app PIN stored as PBKDF2 hash) · prova voce (only after M4; until then the step shows "Disponibile presto").
- [ ] Impostazioni screen: common fields + "Avanzate" (export/import config JSON, model, limits) + "Uso AI".
**Accept**: fresh install → onboarding → lock works on device (manual check list in PROGRESS.md); key never appears in Preferences, logs or the JSON store (unit test greps the serialized store); CI green.

## M3 — Data layer  ·  read: ARCHITECTURE §4
- [ ] `models.ts`, `store.svelte.ts` (runes; typed CRUD; soft delete; `searchText`), `queries.ts` (oggi, in attesa, senza posa, agenda range, search), `migrations.ts`.
- [ ] `persist/crypto.ts` (AES-GCM, key from secure storage), `encrypted-file.ts` (atomic write + rotation + recovery), `indexeddb.ts`, `memory.ts`. Adapter chosen by platform.
- [ ] `format/money.ts`, `format/measure.ts`, `format/date.ts` with exhaustive tests (it-IT: "€ 1.234,50", "1.200 × 1.450 mm", input "120 cm" → 1200 mm, "1,2 m" → 1200).
- [ ] Replace demo memory data with the real store (demo data only via Settings → "Carica dati di prova" in dev builds).
**Accept**: tests cover round-trip encrypt/decrypt, corrupted file recovery, migration v1→v2 fixture, 5 000-record load < 300 ms in Node; app restarts keep data on device (manual).

## M4 — Voice  ·  read: ARCHITECTURE §7, DESIGN.md §5 Assistente
- [ ] `voice/stt.ts`, `voice/tts.ts`, permission rationale screen, MicButton states (idle/listening/thinking/speaking/error), live transcript, haptics, keyboard fallback field.
- [ ] Web dev fallback with Web Speech API + a `?mockstt=` query for Playwright.
- [ ] Onboarding "prova voce" step enabled.
**Accept**: e2e with mock STT; on device: "prova uno due tre" transcribed and read back (manual, logged); mic tap → listening ≤ 300 ms (log timing).

## M5 — Assistant  ·  read: ARCHITECTURE §6, SPEC §4.2, `config/prompts/assistant.it.md`, DESIGN.md §4 ConfirmCard
- [ ] Provider interface + Anthropic implementation (check current API docs first), prompt caching, timeout/retry, usage counter.
- [ ] Tool registry + read tools + write tools for notes, clients, events (others arrive with their modules), `ConfirmCard` protocol, external tools `chiama`/`whatsapp`/`naviga`/`apri_calendario` via `native/intents.ts`.
- [ ] Offline parser + `DaSistemare` queue processed when back online (with confirmation, never silently).
- [ ] `tests/assistant/utterances.it.json` ≥ 40 cases (SPEC §4.2 + variations: dialect-ish phrasing, numbers in words, wrong names, no date), fixtures, `scripts/eval-assistant.mjs`.
- [ ] Polish `config/prompts/assistant.it.md` with `humanizer` + `no-ai-slop` (Detect job), Italian.
**Accept**: fixture tests pass; live eval ≥ 90% (when a key is available; else say so); no write without confirm (test); airplane mode → note saved offline, processed later.

## M6 — Clienti, Agenda, Oggi, promemoria  ·  read: SPEC §4.1 §4.3 §4.6, ARCHITECTURE §10
- [ ] Cliente list/detail with actions (Chiama, WhatsApp, Naviga, Nuovo preventivo), history.
- [ ] Agenda day-list, event editor, local notifications, "Aggiungi al calendario" intent.
- [ ] Oggi composed from queries; rules engine + scheduling; morning briefing (notification + read aloud on tap if enabled).
- [ ] Assistant tools for these modules complete.
**Accept**: e2e for create client → event → appears in Oggi; rules unit tests; notification fires on device (manual).

## M7 — Scheda misure, richiesta fornitore, preventivo, PDF  ·  read: SPEC §4.4, ARCHITECTURE §9, `templates/preventivo/README.md`
- [ ] SchedaMisure screen (MeasureField with big digits, unit shown, voice per row), photos per row.
- [ ] Richiesta fornitore: text + simple PDF, send via WhatsApp/email intent, state + reminder.
- [ ] Preventivo: voci, manodopera modes (config), sconto, IVA list, totals (cents), stati, duplica, numero progressivo, "Crea lavoro" on accept.
- [ ] PDF engine lazy chunk + placeholder template + `#/dev/pdf` tuning page; share PDF.
- [ ] Assistant tools for the module; utterance set extended (+10).
**Accept**: unit tests for totals/rounding (VAT on discounted total, cents rounding half-up), PDF generated in e2e (non-empty, correct number of pages for 30 rows); initial JS budget unchanged (PDF is lazy); first APK handed to Nicola for the father → write "Livello 1 consegnato" in PROGRESS.md.

## M8 — Lavori and Archivio  ·  read: SPEC §4.5 §4.7, ARCHITECTURE §8 (ShareIn) §4
- [ ] Lavori grouped by the 4 states, detail with photos/docs/measures/quote, state change by tap or voice.
- [ ] Archivio: camera, gallery, `ShareInPlugin` ("Condividi con GI4NNY" for PDF/images), search by number/client/supplier/text.
- [ ] `docs/extract.ts`: AI vision extraction (image downscaled to ≤ 1568 px JPEG q0.8; PDFs: first page rendered or sent as document per API docs) → `DocMeta {tipo, numero, data, fornitore, righe?, importi?}` → `match.ts` proposes lavoro/cliente → confirm.
**Accept**: share a PDF from Files/WhatsApp into the app on device (manual); extraction fixture tests; nothing linked without confirmation.

## M9 — Certificazioni vetri (Livello 1 base)  ·  read: `docs/CERTIFICATES.md` (all), SECURITY §Portali
- [ ] Certificazioni screen per lavoro and global list with states and log.
- [ ] "Richiedi" flow: from DDT/fattura/ordine number (typed, dictated or extracted) → choose method: **email to supplier** (prefilled from config template) or **portale** (opens the portal in `PortalActivity`, user logs in, app shows the numbers to search with copy buttons; captures downloaded PDF via `DownloadListener`). No JS automation yet.
- [ ] On PDF received/shared: extract, match against DDT/lavoro, show mismatches, user verifies, archive. Duplicate check by sha256 + numero.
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
