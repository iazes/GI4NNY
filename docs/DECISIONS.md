# Decisions

Format: ID · decision · why · alternatives rejected. Append new ones at the bottom; never rewrite old ones (add a new one that supersedes).

**D1 · Hybrid app: Svelte web UI inside a Capacitor Android shell.**
Why: light APK (system WebView), access to Keystore, biometrics, on-device speech, notifications, share intents and the default-assistant role; the design skills requested are web-based so they apply directly; Nicola can preview and adjust the UI in a desktop browser.
Rejected: PWA (no Keystore, no ACTION_ASSIST, storage can be evicted, weaker share-target and notification support); native Kotlin/Compose (lighter RAM but the skills do not apply and iteration is slower for Nicola); React Native/Expo and Flutter (heavier APK, 15–30 MB).

**D2 · Capacitor major 8, not 9.**
Why: Capacitor 9.2 is out (Dec 2026) but `@aparajita/capacitor-biometric-auth` 10.x and `@aparajita/capacitor-secure-storage` 8.x depend on Capacitor ^8. Upgrade when both support 9.

**D3 · Encrypted JSON document store instead of SQLite.**
Why: data volume is small (≈ 15 quotes/month, thousands of records over years); SQLCipher adds ~3 MB per ABI and a native dependency; one AES-GCM file with atomic writes and rotating copies is simpler, testable in the browser and in Node.
Revisit if load time > 300 ms or file > 20 MB.

**D4 · Svelte 5 over React/Preact.**
Why: smallest runtime, built-in transitions/springs cover the motion rules of the Emil skills; no virtual DOM. React-only libraries named in the skills (Sonner, Vaul, Motion) are replaced by small local components.

**D5 · On-device Android speech recognition, not a cloud STT.**
Why: no extra cost, works offline once Italian is downloaded, no audio leaves the phone. Accuracy on numbers is handled by the confirm card.

**D6 · (Superseded by D19 and D20.) A cloud language model called directly from the phone, no backend.**
Why at the time: one user, personal use; a server would add cost and maintenance. It required a personal API key per user.

**D7 · (Superseded by D21.) Cloud vision for reading documents, no on-device OCR.**
Why at the time: zero APK weight, structured extraction for ≈ tens of documents a month.

**D8 · Glass certificates: assisted-manual first, automation behind config.**
Why: the portal returned no documents for the account in the December 2026 test; automation would be fragile and maybe not allowed. See CERTIFICATES.md.

**D9 · Distribution by signed APK (sideload), no Play Store.**
Why: one user, non-commercial. A single release keystore forever, otherwise updates force an uninstall.

**D10 · Build instead of buy.**
Why: Nicola's choice: personal, voice-first, his graphics, customizable per user. A market comparison of existing craftsman management apps was not done; it can be added as a research task if needed.

**D11 · Vendored and trimmed design skills.**
Why: available in every Claude Code session without installs; website-only parts removed to avoid wrong guidance and weight. See `.claude/skills/_vendor/VENDORED.md`.

**D12 · Product assumptions kept configurable.**
Labor cost method (default manual), units (input cm or mm, stored mm), VAT list (default 22% and 10%, the accountant decides), reminder delays (7 days), briefing time (07:00), spoken replies (on). Source: OPEN-QUESTIONS.

**D13 · MainActivity and the security plugin are Java, not Kotlin.**
Why: that is what the Capacitor template ships; it avoids adding the Kotlin Gradle plugin for about 40 lines.

**D14 · The Content-Security-Policy is injected at build time only.**
Why: the dev server needs inline scripts for hot reload. `vite.config.ts` adds the strict policy to the built `index.html`, and the e2e test runs against that build.

**D15 · (Obsolete since D19.) Version header of the cloud AI API.**
No longer relevant: the app calls no API.

**D16 · Svelte components imported from `.ts` files need `<script lang="ts">`.**
Why: without it svelte-check reports TS7016 for the import.

**D17 · Locally the e2e tests use the system Chrome (`PW_CHANNEL=chrome`).**
Why: the Playwright browser download is blocked in this workspace. CI installs Chromium and does not set the variable.

**D18 · `@capacitor/share` is used for exporting the configuration.**
Why: it lets the user send the JSON file to WhatsApp or mail without a storage permission.

**D19 · No cloud AI, no API keys, no network calls (2026-12-14, Nicola).**
Why: Nicola asked for it: no keys to buy, store or lose, no running cost, nothing leaves the phone. CSP `connect-src 'self'`, `CapacitorHttp` off, no `ai` config section, no key in onboarding or settings. An e2e test fails on any request outside the app. Supersedes D6, D7, D15.
Rejected: keeping an optional key (Nicola said no); an on-device language model (hundreds of MB, slow on a mid-range phone, against the weight budget).

**D20 · The assistant is a local, rule-based Italian bot ("Gianny").**
Why: the father's requests are a small, known set (agenda, clients, call, maps, reminders, appointments, measures, open quotes, things to fix). A deterministic parser is instant, offline, testable phrase by phrase, and its trigger words live in config (`assistant.vocabulary` + `profile.vocabulary`, `productAliases`, `eventAliases`) so each user can add the way he talks. Writes always go through the confirm card. Code in `src/lib/assistant/`.
Trade-off: free-form sentences outside the vocabulary are not understood; the bot says so and offers three phrases. New phrasings are added to config, not code.

**D21 · Documents are entered by hand, not read by AI.**
Why: follows from D19. The photo or PDF is attached and the user types number and date on the `Documento` screen; until then the document waits in "Da sistemare". On-device OCR can be reconsidered if typing proves too slow (it would add native weight).

**D22 · Apple-style design language; glass only on the floating layer.**
Why: Nicola's reference (iOS-style dashboard). Soft cool background with static radial glows, white 28 px content cards, ink-filled selection, big regular-weight numbers, pill chips, round icon buttons, floating capsule tab bar. Following the HIG (`materials.md`, `liquid-glass.md`), glass (backdrop blur + saturate, translucent fill, hairline highlight) is used only on the tab bar, the mic and sheets, never on cards; opaque fallbacks for reduced transparency and increased contrast. Light font weights avoided (HIG typography). The project's hard rules still win (56/64 px targets, 18 px body, 7:1 text contrast).

**D23 · How the bot reads numbers, times and measures.**
An hour from 1 to 6 without "mattina" is afternoon ("alle tre" = 15:00); a weekday said on that same weekday means next week; a time already past today means tomorrow. Measures: explicit unit wins; a decimal under 10 is metres ("uno e venti" = 1.200 mm); a bare number under 400 is cm when `cm` is in `units.lengthInput`; otherwise mm. A reminder with no day is for today, all day. An appointment with no day makes the bot ask "Per quando?".

**D24 · Speech only on the device.**
Why: D19. `src/lib/native/speech.ts` uses the Web Speech API only where it runs locally (`processLocally`) and `speechSynthesis` only with a `localService` voice. Android WebView has neither, so until M4 the phone offers the keyboard; M4 wires the native on-device recognizer and TTS.

**D25 · Tab bar keeps labels; the mic floats above it as the accent circle.**
Why: five labels at 16 px need the full width of the capsule at 412 px; putting the mic inside would have forced icon-only tabs or smaller text, both bad for this user. Tab labels are a fixed 16 px (like system tab bars, which do not scale with text size) so the bar never breaks at large font scales; everything else scales.

**D26 · One scroll container with large titles that collapse.**
Why: the `main` element scrolls, so the large title scrolls away and a small title fades into a sticky bar via CSS scroll-driven animations (no JS listener). Without support the large title simply scrolls away. The bar uses a scroll-edge fade, not a blur, to keep backdrop-filter to the few floating elements.

**D27 · Assistant writes are in memory until M3.** (Superseded by D28: they are saved now.)
Why: the data layer (encrypted store) is M3. Confirmed writes update the reactive store now and will persist once M3 lands; nothing else changes in the bot.

**D28 · One write path: `store.commit(next)`, saved 400 ms later or when the app goes to the background.**
Why: every screen and the bot already produced a new `Dati` value; a single commit point keeps saving, debouncing and "never overwrite an unreadable file" in one place.

**D29 · The schema version is written in clear in the file header and authenticated by the AES-GCM additional data.**
Why: the loader must know which migrations to run before decrypting; the AAD makes a changed version number fail to decrypt.

**D30 · Daily copies are rotated before the first write of a new day, three kept.**
Why: a damaged current file loses at most today's changes; the app says so with a notice.

**D31 · In a browser the store uses IndexedDB with a fixed development key and starts from demo data.**
Why: Playwright and dev need content on every screen; this data never reaches a phone. On the phone a fresh install starts empty, and "Carica dati di prova" exists only in dev builds.

**D32 · No precomputed `searchText`; search normalizes on the fly.**
Why: a few thousand records at most; the 5 000-record load test passes with time to spare, and one fewer derived field cannot go stale. Revisit if search feels slow on the phone.

**D33 · `@capacitor/filesystem` 8.1 added (listed in ARCHITECTURE §2).**
Why: the store file lives in `Directory.Data/gi4nny/`, the app's private directory.

**D34 · The father's own calculations become pure engines in `src/lib/calc/`, rules in config.**
Why: glass sizes, price per m² and ledger totals are arithmetic he already does; written as small pure functions with his worked examples as tests, a wrong rule is one config value, not a code change. Values not confirmed yet are marked (profile "da verificare", prices `null`) and never guessed.

**D35 · The glass result shows every step.**
Why: he trusts his calculator; seeing "1.200 − 50 − 50 = 1.100" lets him check the app against it, and a wrong rule is visible at once.

**D36 · Ledger amounts are stored as said (VAT included) and a DDT purchase is stored without an amount.**
Why: he knows the amount only from the invoice, which arrives later; a movement with `inAttesaFattura` keeps the purchase from being forgotten. VAT handling waits for Q28.

**D37 · Supplier prices come from imported price lists, not from reading supplier websites.**
Why: the app makes no network calls (D19). Scraping sites breaks when they change and would send requests from the phone to new hosts; CLAUDE.md requires Nicola's decision for any new host.

**D38 · Conti and Calcolo vetri are reached from Oggi (section "Strumenti"), not new tabs.**
Why: five tabs already fill the floating bar at 18 px labels. Both are also one sentence away through the assistant.

**D39 · Period filter on Conti uses chips, not a segmented control.**
Why: "Settimana" does not fit a quarter of the width at the 18 px minimum and wrapped onto two lines.

**D40 · Screens other than Oggi, the bot and the demo data load as separate chunks.**
Why: initial JS had grown to 81 KB of 90. Now 56.6 KB: `App.svelte` loads each screen with `import()` and fetches them all while the phone is idle, the bot loads through `assistant/engine.ts` when the sheet opens (or at idle), and the demo JSON only in a browser. Navigation stays instant because the chunks are already there after the first seconds.

**D41 · Voice input only through Android's on-device recognizer; otherwise the keyboard.**
Why: `@capgo/capacitor-speech-recognition` 8.6 has `useOnDeviceRecognition` and `isOnDeviceRecognitionAvailable({language:'it-IT'})`, but no way to force the default recognizer offline. The default (Google) recognizer may send audio to a server, so when the phone has no on-device Italian model the mic says so and the keyboard stays. Allowing the online recognizer is a privacy choice for Nicola (CLAUDE.md: new host), not made here. On many phones the on-device model appears after downloading Italian in Settings › System › Languages › Speech (Google), to be checked on the father's phone.

**D42 · Replies are read with Android's TTS engine and its installed Italian voice.**
Why: `@capacitor-community/text-to-speech` 8.0 speaks with the system engine; no network voice is selected. The mic shows "speaking" while it reads and a tap on the mic stops it.

**D43 · `dist/` budget raised from 350 to 400 KB; the demo chunk counts as lazy.**
Why: four new screens, the bot intents and the quote editor brought `dist/` (without the lazy PDF chunk) to 362 KB. The initial JS that decides start-up time is 59 KB of 90, and the APK budget (8 MB) is far away. The demo data chunk is only loaded in a browser. Raised openly here instead of shrinking features.

**D44 · Quotes are priced per m² with labour included; rows keep how their price was made.**
Why: that is how the father works (SPEC §4.4). `Voce.calcolo` stores type, size and surcharges, so changing a surcharge works the row out again; a price typed by hand drops the calculation for that row. Labour mode for these quotes is `inclusa`.

**D45 · Built-in PDF layout until Nicola's template exists.**
Why: the quote has to leave the phone now. `src/lib/pdf/pdf-quote.ts` draws a clean A4 with Helvetica (accents, € and × included); when `templates/preventivo/template.pdf` and `layout.json` arrive, the same input fills them.

**D46 · A browser preview of the app for Nicola, built with `npm run build:preview`.**
Why: Nicola could not see the app without installing the APK. The preview build uses relative paths, skips the CSP meta (the hosting page has its own policy), opens on Oggi with the demo data, and falls back to unsaved demo data when browser storage is blocked. It is shown inside a phone frame (`app.html` in an iframe). Voice and PDF only work on the phone. The phone build is unchanged.
