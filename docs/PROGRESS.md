# Progress

Updated by the agent at the end of every milestone. Newest log entry on top.

## Status
| Milestone | State | APK / notes |
|---|---|---|
| M0 Scaffold, CI | done | CI green, debug APK only until signing secrets exist |
| M1 Design system, shell | done | 20 screens on demo data, light and dark, screenshots checked by hand |
| M2 Security, config, onboarding | done | Native parts (biometric, FLAG_SECURE, font scale) built in CI, not yet tried on a phone | | |
| M3 Data layer | todo | |
| M4 Voice | todo | |
| M5 Assistant | todo | |
| M6 Clienti, Agenda, Oggi | todo | |
| M7 Misure, fornitore, preventivo, PDF | todo | |
| M8 Lavori, Archivio | todo | |
| M9 Certificazioni (L1) | todo | |
| M10 Android assistant integration | todo | |
| M11 Commercialista, backup, polish, release | todo | |

## Waiting on Nicola
- Anthropic API key with a monthly spend limit (needed from M5; onboarding already accepts it).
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
- ✓ CSP in the built page only allows `self` and `https://api.anthropic.com`; no console errors in the onboarding e2e.
- ✓ allowBackup off, cleartext off, API key and PIN hash only in secure storage.
- Not done: the formal impeccable `critique` and `audit` passes were not run as tools; the review was done by hand from screenshots. Run them at M11.
- Not verifiable here: native build (CI only), biometric prompt, FLAG_SECURE, font scale inside the WebView.

## Log
- 2026-12-14 · Session A done: M0 scaffold and CI, M1 design system and demo shell, M2 lock, config, onboarding, settings. 23 unit tests, 45 e2e tests. A fresh install now shows onboarding first and locks only after it. Next: Session B (M3 data layer, M4 voice) on request.
- 2026-12-14 · Project prepared (docs, vendored skills, CI skeleton, config, graph). No app code yet. Next: Session A (M0–M2).
