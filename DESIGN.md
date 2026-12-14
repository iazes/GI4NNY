# GI4NNY — Design

Owner of the visual identity: **Nicola** (designer). Since 2026-12-14 the app follows an **Apple-style
language** from Nicola's reference (iOS dashboard: cool lavender-grey background with soft peach and blue
glows, big white rounded cards, big numbers, icon-in-circle labels, pill chips with the selected one in
black, round icon buttons, a floating glass capsule tab bar with one peach accent circle). DECISIONS D22.
Change tokens here first, then `src/styles/tokens.css`. Code reads tokens only; no raw hex in components.

Mode: **Operate** (impeccable). Platform: **android** for behaviour (system Back, insets, snackbars);
the look follows Apple's HIG through the `apple-design` skill, translated to CSS. Hard rules of
`gi4nny-design` win over the HIG where they differ (targets 56/64 px, body 18 px, text contrast 7:1).

## 1. Who and where
One craftsman, Android phone, voice first. Sun, workshop, van, client's house. Hands busy or dirty.
Reads numbers more than words. Must understand every screen at first sight without training.

## 2. Tokens (contrast computed from the hex values, WCAG formula)

```css
:root {
  /* content layer */
  --bg: #EEF0F5;         /* cool grey-lavender */
  --surface: #FFFFFF;    /* cards */
  --surface-2: #F6F7FA;  /* pressed rows */
  --ink: #111318;        /* 18.6:1 on surface, 16.3:1 on bg */
  --ink-2: #454955;      /* 9.0:1 on surface, 7.9:1 on bg, 7.1:1 on the blue tint — never lighter */
  --on-ink: #FFFFFF;     /* 18.6:1 on ink */
  --line: #858A96;       /* 3.5:1 on surface: field borders (non-text, ≥ 3:1) */
  --hairline: rgb(17 19 24 / .08);  --fill: rgb(17 19 24 / .06);
  --accent: #FFB78F;     --on-accent: #111318;   /* 11.0:1 — the mic, the listening state, the confirm mark */
  --accent-strong: #FF8F57;                      /* listening */
  --ok: #11643A (7.2:1)  --warn-text: #7A4300 (8.0:1)  --danger: #A21C15 (7.7:1) — on surface
  --focus: #2F5BD3;      /* focus ring, 5.2:1 on bg */
  --tint-peach #FFE3D3 · --tint-blue #DCE5FF · --tint-green #DCF1E4 · --tint-amber #FDEBD3 · --tint-red #FCE1DE · --tint-lilac #E6E3FA
  --primary: var(--ink); /* primary action = ink capsule, white text, 18.6:1 */
  --glow-1/2/3: peach, blue, lilac radial gradients behind everything (static)
  /* floating layer only */
  --glass: rgb(255 255 255 / .66);  --glass-strong: rgb(250 250 252 / .84);
  --glass-edge: rgb(255 255 255 / .85);  --glass-line: rgb(17 19 24 / .10);
  --glass-blur: blur(24px) saturate(1.5);
}
dark: --bg #0E0F13 · --surface #1B1D24 · --ink #F4F5F8 (15.4:1 on surface) · --ink-2 #B8BCC8 (8.9:1)
      --line #6F7480 (3.6:1) · --accent #FFB48C · --ok #6FD39A (9.2:1) · --warn-text #FFC76B (10.9:1)
      --danger #FF9A90 (8.2:1) · --primary = light ink with dark text (17.6:1) · glows dimmed · glass rgb(30 32 40 / .62)
type: system-ui (Roboto on Android), rem so Android font scale applies; html 112.5% = 18 px
  --t-body 18 · --t-small 16 (minimum) · --t-title 24 · --t-display 32 (numbers that matter)
  --t-large 34 (large titles, 700) · --t-hero 48 (Oggi summary numbers, weight 500)
radius: --r-sm 14 · --r-md 20 (fields) · --r-lg 28 (cards) · --r-xl 34 (sheets) · --r-full (buttons, chips)
targets: --tap 56 · --tap-primary 64 · --chip 48 visual / 56 touch · --icon-btn 48 visual / 56 touch
         --mic 72 · --tabbar 72 · --float-gap 12
```

Rationale:
- **Colour is spent in one place**: the peach mic. Everything else is ink on white or grey; status colour
  goes on icons and tinted circles, while text on tints stays ink (all ≥ 7:1). Nothing is colour-only.
- **Big numbers in regular weight (500)**, not light: the HIG says to avoid light weights, and sunlight
  needs mass. Bold (700) only for titles.
- **Glass only on the floating layer** (tab bar, mic, sheets), never on content cards (`liquid-glass.md`
  › Where the material belongs). Five glass surfaces at most on screen; `backdrop-filter` nowhere else.
  Fallbacks: `prefers-reduced-transparency` → opaque, no blur; `prefers-contrast: more` → opaque, visible
  borders, no glows. Reduced motion → durations 0.
- **Dark theme is first class**: the same language with lightness steps (bg → surface → surface-2), dimmed
  glows, light ink selection. Settings can still force light/dark (sunlight in the van; see review notes).

## 3. Layout and navigation
- Single column, 16 px side padding, content max width 560 px. `main` is the one scroll container.
- **Large title** (34 px bold) at the top of every screen, optional eyebrow above it ("Ciao Gianni", "Cliente");
  on scroll it fades into a small title in a sticky bar with a scroll-edge fade (CSS scroll-driven animation,
  no blur). Detail screens: round back button top-left; at most one round icon button top-right (Oggi: settings).
- **TabBar**: floating glass capsule 12 px from the edges, 72 px tall, five tabs with icon + label always
  visible (Oggi · Clienti · Lavori · Agenda · Archivio); the selected tab has an ink capsule behind the icon.
  Labels are a fixed 16 px so five fit at 412 px at any font scale (D25).
- **MicButton**: 72 px peach glass circle floating above the right end of the tab bar, on every screen except
  Lock and Onboarding. Opens the assistant sheet.
- Lists: white cards (28 px) with rows ≥ 68 px, inset hairline separators, optional icon in a 40 px tinted circle,
  title 18 px semibold, subtitle 16 px `--ink-2`.
- Sheets: glass, 34 px radius, inset 8 px from the edges, grabber, drag to dismiss; the screen behind is inert.
- Snackbar: ink capsule above the tab bar, left of the mic, 4 s, one action.

## 4. Key components
- **BigButton**: capsule, 64 px. Variants: primary (ink fill, one per screen), secondary (white + hairline),
  tonal (grey fill, for repeated actions in lists), danger, text.
- **IconButton**: 48 px circle inside a 56 px touch box. Variants: plain (grey fill), filled (white + shadow,
  top-right buttons), ink.
- **Chip**: pill 48 px visual / 56 px touch; selected = ink fill. Used for suggestions and filters.
- **Segmented**: grey capsule track, selected segment ink filled, segments 56 px.
- **Card / Row / Toggle**: see §3. Toggle on = ink track.
- **ConfirmCard** (the most important component): white card, peach check mark, title "Ho capito così:",
  label/value rows with values in 32 px when they matter (name, phone, measures, when), then **Conferma**
  (primary, 64 px) and **Correggi** / **Annulla** (tonal, side by side). Never auto-confirms; never hides a number.
- **StatusChip**: tinted pill, icon in the status colour, ink text.
- **Oggi tiles**: 2 × 2 white cards: tinted icon circle + big number (48 px), label, one line of context
  ("il primo alle 09:30", "1 in ritardo" in red).
- **EmptyState**: 80 px white circle with the icon, one sentence, one action.

## 5. Screens
- **Oggi**: eyebrow greeting, large title = the date as he says it ("Lunedì 14 dicembre"), settings button
  top-right · four summary tiles (Appuntamenti, Da fare, Preventivi, Da posare) · sections Appuntamenti (time,
  client, place, Maps), Da fare (late in red with icon), Preventivi in attesa (Chiama/WhatsApp), Lavori pronti
  senza data, Cose da sistemare. Empty sections hidden. No charts.
- **Assistente** (tall glass sheet): header with the assistant's name (`assistant.spokenName`, "Gianny") and
  "Funziona anche senza rete" · conversation: his phrases in ink bubbles on the right, replies in white bubbles
  on the left with optional list items (tap to open), an "Apri …" tonal button or a call/Maps primary button ·
  confirm cards inside the thread; after Conferma/Annulla the card becomes one line ("Fatto, …") · three
  suggestion chips on the empty state and after a phrase it did not understand · bottom: capsule text field,
  the mic (peach) or the send button (ink) when there is text.
- **Cliente**: eyebrow "Cliente", name as large title, address under it · three contact-card tiles (Chiama,
  WhatsApp, Naviga) · Nuovo preventivo (primary) · sections Lavori, Preventivi, Appuntamenti, Documenti, Note.
- **Scheda misure**: rows as cards with W × H in 32 px · "Aggiungi a voce" opens the assistant with
  "aggiungi misura per <cliente>:" already typed · "Manda al fornitore".
- **Preventivo**: header chip, voci, totals with the total in 32 px · Genera PDF (primary), WhatsApp, Cambia stato.
- **Lavori**: segmented Lavori/Preventivi · four groups in fixed order, Completati folded.
- **Archivio**: capsule search field · filter chips in one scrolling row · rows with a type icon · "Aggiungi un
  documento" sheet explains the manual entry.
- **Documento**: number big; if not checked, "Completa a mano" (Numero, Data) + "Salva i dati" (D21).
- **Da sistemare**: each item has "Chiedi all'assistente".
- **Certificazioni**: cards per DDT with state chip, last log line, "Richiedi" (tonal).
- **Lock**: glows, white circle with the lock, large title, "Sblocca" at the bottom.
- **Onboarding** (4 steps): progress segments · tinted icon circle · large title · body · primary at the bottom.
  Steps: name, trade, lock, meet the assistant (example phrases).

## 6. Motion
Default: none. Allowed: press feedback, sheet enter/exit (`--d-slow`, `--ease-out`), snackbar, mic
listening pulse (opacity/scale only, stops in `prefers-reduced-motion`), list item insert/remove
(`choreograph`, ≤ 3 items staggered 30 ms). Nothing on keyboard or high-frequency actions. Everything
interruptible.

## 7. Icons
Lucide via `better-icons`, stroke 2, 24 px (22 px in rows, 20 px in chips and tiles), `currentColor`. Inline SVG map in
`ui/Icon.svelte`, only the icons used (tree-shaken at build). Brand: WhatsApp and Google Maps from
`simple-icons`, in brand color, on the buttons that open those apps.

## 8. Quote PDF (graphics by Nicola)
Nicola designs `templates/preventivo/template.pdf` (A4, page 1 + continuation page) and gives field
positions in `layout.json` (see ARCHITECTURE §9 and `templates/preventivo/README.md`). The app never
changes his layout; it only fills fields.

## 9. Review notes (apple-design, 2026-12-14)
Self-review of the screenshots in `.artifacts/screens/` against `accessibility.md`, `typography.md`,
`color.md`, `layout.md`, `tab-bars.md`, `materials.md`, `liquid-glass.md`. No Critical findings left.
- Kept on purpose (Medium): Settings has a light/dark switch although the HIG prefers following the system;
  default is "Come il telefono" and the switch helps in direct sunlight.
- Kept on purpose (Medium): tab labels do not scale with text size (system tab bars behave the same).
- Known (Medium): at rest the mic can cover the last control of a long screen; the page bottom padding lets
  every control scroll above it.
- Known (Low): without scroll-driven animation support the small title in the sticky bar stays hidden.

## 10. Regole apprese
(`learn-taste` appends here: rule · why · date.)
