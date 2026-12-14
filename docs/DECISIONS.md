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

**D6 · Claude API called directly from the phone, no backend.**
Why: one user, personal use; a server would add cost, maintenance and another place where data lives. Each user brings an API key with a spend limit. Provider behind an interface so another provider can be plugged in per user.

**D7 · AI vision for reading documents, no on-device OCR.**
Why: zero APK weight, better structured extraction (numbers, dates, line items) for ≈ tens of documents a month. Offline: documents wait in "Da sistemare".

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

**D15 · Anthropic API version header is `2026-10-21`.**
Why: it is the version the docs recommended on 2026-12-14; `2023-06-01` is still accepted. Check again at M5 before building the assistant.

**D16 · Svelte components imported from `.ts` files need `<script lang="ts">`.**
Why: without it svelte-check reports TS7016 for the import.

**D17 · Locally the e2e tests use the system Chrome (`PW_CHANNEL=chrome`).**
Why: the Playwright browser download is blocked in this workspace. CI installs Chromium and does not set the variable.

**D18 · `@capacitor/share` is used for exporting the configuration.**
Why: it lets the user send the JSON file to WhatsApp or mail without a storage permission.
