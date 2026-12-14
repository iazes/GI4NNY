---
name: gi4nny-design
description: Router for every UI, motion, icon or copy task in GI4NNY. Use BEFORE touching any screen, component, CSS token, animation, icon, user-facing string, assistant reply style or PDF wording. Says which vendored skill to load for the job, which parts to ignore, and the hard rules for this user (one older craftsman, Android phone, voice first, workshop light and noise).
---

# GI4NNY design router

GI4NNY is a phone app (Capacitor WebView on Android) for one craftsman who builds and installs
windows and doors. He uses the phone with dirty hands, in sun or a dark workshop, often with gloves
off for a few seconds, and he talks to it more than he types. Every design decision is judged by one
question: **does this save him a step or a mistake?**

Read `DESIGN.md` first (tokens, components, screen rules). The visual language is Apple-style (D22): for
glass, tab bars, materials and HIG reviews also use the `apple-design` skill; glass only on the floating layer. Then load only the skill the task
needs. Never load all of them.

## Which skill for which job

| Job | Load | Notes |
|---|---|---|
| New screen or big redesign | `impeccable` → `shape`, then `new-work` | Mode = **Operate**. Platform = `android` (load `reference/android.md`). PRODUCT.md and DESIGN.md already exist at the repo root: do not rerun `init`. |
| Any UI edit, even small | `impeccable/reference/craft-floor.md` | Read right before editing. |
| Review a finished screen | `impeccable` → `critique`, `audit` (use `audit.native.md`) | Screenshots from Playwright at 412×915 or from `adb`, never guessed. |
| Final pass before an APK | `impeccable` → `polish`, `harden` | `harden` covers errors, empty states, long names. |
| Button/press states, sheets, popovers, details | `emil-design-eng`, `make-interfaces-feel-better` | One styling system only: plain CSS with the tokens in `src/styles/tokens.css`. |
| Make the WebView feel installed | `mobile-native` | Mandatory checklist at M1. Hover off on touch, no tap flash, `100dvh`, no input zoom, safe areas, `overscroll-behavior`. |
| Add motion | `animate` (+ `choreograph` for lists) | Purpose first. Most screens need **no** motion. |
| Drag, swipe, bottom sheet | `gestures` | 1:1 finger tracking, interruptible. |
| Motion review | `review-animations`, `interrupt-ui`, `animation-performance` | Transform/opacity only. 60 fps on a mid-range phone. |
| App feels slow or busy | `remove-animations` | Default answer is "remove it". |
| Stress test a screen | `break-ui` | Long Italian names ("Società Cooperativa Edilizia San Giuseppe a r.l."), 0 items, 300 items, missing phone, huge numbers (€ 1.234.567,89), measures like 2380×1450 mm. |
| Content jumps on load | `fix-layout-shift` | |
| Icons | `better-icons` | One library only: **Lucide** (`lucide:*`), stroke 2, inlined as SVG at build time. Real brand icons (WhatsApp, Google Maps) via `simple-icons:*` in brand color. Never an emoji as an icon. |
| Any text the user reads or hears | `humanizer` + `no-ai-slop` + `design-taste-frontend/references/copy*.md` | Apply the principles to **Italian**. See rules below. |
| Nicola corrects a design choice | `learn-taste` | Turn the correction into a rule in `DESIGN.md` § "Regole apprese". |

Ignore in this repo: anything about landing pages, heroes, marketing sections, shaders, scenes,
photos-per-screen, hover micro-animations, Sonner/Vaul/React libraries, React Native/Expo, Swift.

## Hard rules (override any skill)

1. **Touch targets ≥ 56 px** (Material says 48 dp; this user gets more). Primary actions ≥ 64 px tall, full width.
2. **Body text ≥ 18 px**, numbers that matter (measures, totals, dates) ≥ 24 px, tabular figures. Respect Android font scale: sizes in `rem`, never fixed `px` for text.
3. **Contrast ≥ 7:1** for text (AAA), because of sunlight. Dark theme is first class, not an invert.
4. **One primary action per screen.** The mic button is always reachable with the right thumb.
5. **Max 2 taps** from the home screen ("Oggi") to start any frequent task. Voice: 0 taps after the mic.
6. **Write = confirm.** Anything the assistant writes shows a confirm card first: what it understood, in big type, numbers in digits with units (`1.200 × 1.450 mm`), buttons *Conferma* / *Correggi* / *Annulla*. Reading and searching never ask.
7. **No jargon, no English** in the UI. "Lavori", not "Commesse" if Nicola's profile says so (labels come from `config`/`src/lib/i18n/it.ts`, never hard-coded in components).
8. **Feedback after every action**: snackbar with plain words + haptic tick. Errors say what happened and what to do, never codes.
9. **Offline is normal**: the workshop has bad signal. Everything works offline, the assistant included (it runs on the phone). Only the supplier portal (L2) needs network, and it says so plainly.
10. **Weight budget**: no UI library, no icon font, no web font by default (system Roboto). Each new dependency needs a line in `docs/DECISIONS.md`.

## Copy rules (Italian)

- Speak like a person from the trade talking to a colleague: short, concrete, informal "tu".
- No: "Certamente!", "Ecco a te", "Ottima domanda", "Spero ti sia utile", "Non esitare a",
  exclamation marks in series, emoji, "come assistente AI", triads for rhythm, "non solo X ma anche Y",
  bold labels inside sentences, em dashes as decoration.
- Yes: verb first on buttons ("Salva", "Manda a Rossi", "Chiama"), numbers in digits, names of
  real things (cliente, misure, DDT), the date as he says it ("giovedì 18").
- Spoken replies (TTS) ≤ 2 short sentences. Say the result, then at most one question.
- Before shipping a batch of strings: run the `no-ai-slop` **Detect** job on `src/lib/i18n/it.ts`
  and on `src/lib/assistant/phrases.it.ts`, fix what it flags.
