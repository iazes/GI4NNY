# Progress

Updated by the agent at the end of every milestone. Newest log entry on top.

## Status
| Milestone | State | APK / notes |
|---|---|---|
| M0 Scaffold, CI | done | CI green, debug APK only until signing secrets exist |
| M1 Design system, shell | done | 20 screens on demo data, light and dark, screenshots checked by hand |
| M2 Security, config, onboarding | done | Native parts (biometric, FLAG_SECURE, font scale) built in CI, not yet tried on a phone |
| M3 Data layer | done | Encrypted store with daily copies; restart keeping data still to try on a phone |
| M4 Voice (on-device) | done (device check left) | On-device recognizer + TTS wired; airplane-mode test on a phone still to do |
| M5 Local bot | partly done | Offline Italian bot with 13 intents, confirm card, fallback; writes in memory until M3 |
| M6 Clienti, Agenda, Oggi | todo | |
| M7 Misure, fornitore, preventivo, PDF | partly done | Quote from the sheet priced per m², fixed items, VAT, discount, PDF on WhatsApp, states, job on accept; supplier request and Nicola's template left |
| M8 Lavori, Archivio | todo | |
| M9 Certificazioni (L1) | todo | |
| M10 Android assistant integration | todo | |
| M11 Commercialista, backup, polish, release | todo | |
| M12 Calcolo vetri | nearly done | Engine, bot, screen, profile and rule editor, order from the measure sheet; the father enters his real profiles and checks 3 windows |
| M13 Conti | nearly done | Voice and hand entries, edit/delete with undo, DDT then invoice, totals, to collect, CSV export; waiting for Q28–Q29; live from Jan 2027 |
| M14 Listini fornitori | todo | Waiting for Q30 |

## Waiting on Nicola
- Quote PDF: fill `config/local` business data (name, P.IVA, address, phone, IBAN) and, when ready, the graphic template (`templates/preventivo/README.md`). Until then the PDF uses a clean built-in layout.
- On the test phone: Settings › System › Languages › Speech (Google): download Italian for offline use, then try the mic in airplane mode. If the father's phone has no on-device Italian, decide whether the online recognizer is acceptable (D41).
- With the father, open Impostazioni › Profili e regole vetri and enter his real profiles and rules (Q23–Q26), then check 3 windows against his calculator. Ask the rest of OPEN-QUESTIONS Q27–Q32 (glass rules and the real profile thicknesses, surcharges and fixed prices, VAT in the ledger, categories, suppliers and price lists, invoice software). Best at home with a profile catalogue and the calculator: check 3 real windows against `#/vetri`.
- Tell the father: supplier prices will come from price list files, the app stays offline (SPEC §4.13).
- Ask the father for 10 phrases he would really say (OPEN-QUESTIONS Q20–Q22) and check them in the assistant: anything not understood goes into `assistant.vocabulary`.
- Look at the new design on the screenshots (CI artifact `screens`) and say what to change (rules go to DESIGN.md §10).
- OPEN-QUESTIONS Q1–Q3 for Cristal Sud (needed at M9).
- Install the M2 debug APK on a test phone (not the father's) and tick the device checklist below.
- OPEN-QUESTIONS Q4 (signing key custody) before the first install on the father's phone.

## Manual device checklist (fill per milestone: ✓ / ✗ + phone model)
- [ ] Install over previous version keeps data
- [ ] Lock on open, re-lock after background
- [ ] Recents shows a blank card (FLAG_SECURE)
- [ ] Font size 1.3× still readable, nothing clipped
- [ ] Dark theme
- [ ] Mic → listening ≤ 300 ms; Italian transcription of numbers
- [ ] Notifications fire at the right time
- [ ] Share PDF from WhatsApp into GI4NNY
- [ ] Long-press assistant opens GI4NNY listening (M10)
- [ ] Cold start ≤ 2 s; idle RAM ≤ 150 MB

## Hard-rule check after M2
- ✓ Initial JS 53.9 KB gz (limit 90), CSS 4.6 KB gz (limit 15), dist 202 KB (limit 350).
- ✓ All UI strings in `src/lib/i18n/it.ts`; `npm run check` enforces it.
- ✓ Tap targets, text size, dark theme, one primary action per screen, checked on screenshots at 412×915.
- ✓ CSP in the built page allows `connect-src 'self'` only; no console errors and no outside request in the onboarding e2e (updated 2026-12-14).
- ✓ allowBackup off, cleartext off, PIN hash only in secure storage; no API keys anywhere.
- Not done: the formal impeccable `critique` and `audit` passes were not run as tools; the review was done by hand from screenshots. Run them at M11.
- Not verifiable here: native build (CI only), biometric prompt, FLAG_SECURE, font scale inside the WebView.

## Hard-rule check after the 2026-12-14 change (offline bot + Apple-style design)
- ✓ Initial JS 67.5 KB gz (limit 90), CSS 6.9 KB gz (limit 15), dist 257 KB (limit 350).
- ✓ No network: CSP `connect-src 'self'`, `CapacitorHttp` off, e2e fails on any outside request; no AI vendor, model name or key left in code, config or docs.
- ✓ Text contrast ≥ 7:1 light and dark (ratios in DESIGN.md §2); targets 56/64 px; body 18 px; glass only on tab bar, mic, sheets, with opaque fallbacks.
- ✓ 130 unit tests (109 for the assistant), 52 e2e (5 assistant flows, screenshots light/dark incl. the conversation).
- Not verifiable here: glass and scroll-driven titles inside the Android WebView, speech on the phone (M4).

## Log
- 2026-12-24 · M7 (quote part): "Fai il preventivo" on a measure sheet makes a quote priced per m² (`quote/quote.ts`), with surcharges and fixed items by tap, hand-written prices, VAT chips, discount; "Manda su WhatsApp" builds the PDF (`pdf/pdf-quote.ts`, pdf-lib, lazy) and marks it sent; Accettato → "Crea il lavoro"; Duplica. dist budget 400 KB (D43).
- 2026-12-24 · M12: `#/profili-vetri` edits the rules (battuta, aria centrale, aria vetro, per lato, dividi per ante) and the profiles; the yellow warning on `#/vetri` links there. Measure sheet "Ordine vetri" makes one order text from all rows (`ordineVetri`, `anteDaApertura`). Q23–Q26 can now be answered directly in the app.
- 2026-12-24 · M13: write a movement by hand, edit or delete it (undo in the snackbar), "Da incassare" from accepted quotes minus income on their job, month CSV for the commercialista through the share sheet (`calc/conti.ts` `daIncassare`, `csv`; e2e `conti.spec.ts`).
- 2026-12-24 · M4 voice: on-device Android recognizer (it-IT, partial results, `useOnDeviceRecognition`), keyboard when the phone has none (D41); TTS with the installed Italian voice (D42); microphone explanation before Android asks; mic states listening/thinking/speaking; haptic tick; `?mockstt=` for e2e; onboarding last step lets him try "cosa ho oggi". Screens, bot and demo data load as chunks: initial JS 56.6 KB (D40). Device checks left: airplane mode, timing ≤ 300 ms.
- 2026-12-24 · Interview needs (SPEC §1, §4.11–§4.13): glass sizes from the frame with every step (`calc/vetri.ts`, screen `#/vetri`), quote price per m² with surcharges and fixed items (`calc/prezzo.ts`), income and expenses by voice with DDT-then-invoice (`calc/conti.ts`, schema v2, screen `#/conti`), to-bring list per job (bot + job screen + Oggi), money per job. 7 new bot intents, 183 unit tests, 63 e2e. Initial JS 81.2 KB of 90 (D40). New milestones M12–M14; TASKS re-planned. Next: M4 voice, then M12 with the real profiles.
- 2026-12-14 · M3 data layer: AES-GCM store file with atomic write, 3 daily copies and recovery, key in secure storage, migrations, 30-day purge of deleted records. Every change goes through `store.commit()` and is saved after 400 ms or when the app goes to the background. Bot writes are now kept. Tests: round-trip, tampering, damaged file recovery, v1→v2 fixture, 5 000 records under 300 ms, e2e reload keeps a new client. Also: fade under the floating tab bar. Next: M4 voice.
- 2026-12-14 · Direction change by Nicola: no API keys or cloud AI, an offline Italian bot (Gianny), Apple-style design. Done in the commits before this entry.
- 2026-12-14 · Change of direction from Nicola: no API keys, a local bot, Apple-style design, all in Italian. Removed every cloud AI piece (key step, settings, config, CSP host, tests). Built "Gianny", an on-device rule-based Italian assistant (numbers and dates in words, 13 intents, vocabulary in config, confirm card for every write, fallback chips) wired into the assistant sheet. Redesigned tokens, components and every screen (glass only on the floating layer). Documents are now entered by hand. Docs and decisions D19–D27 updated. Next: Session B (M3 data layer, M4 on-device voice, M5 bot completion).
- 2026-12-14 · Session A done: M0 scaffold and CI, M1 design system and demo shell, M2 lock, config, onboarding, settings. 23 unit tests, 45 e2e tests. A fresh install now shows onboarding first and locks only after it. Next: Session B (M3 data layer, M4 voice) on request.
- 2026-12-14 · Project prepared (docs, vendored skills, CI skeleton, config, graph). No app code yet. Next: Session A (M0–M2).
