# GI4NNY — Design

Owner of the visual identity: **Nicola** (designer). This file starts with functional constraints and a
neutral, high-contrast starter system so the app can be built now. When Nicola gives a direction (palette,
type, brand mark, quote graphics), update the tokens here first, then `src/styles/tokens.css`. Code reads
tokens only; no raw hex or px in components.

Mode: **Operate** (impeccable). Platform: **android** (Material conventions for structure and
navigation: system Back, edge-to-edge insets, snackbars, bottom sheets; the brand lives in tokens).

## 1. Who and where
One craftsman, Android phone, voice first. Sun, workshop, van, client's house. Hands busy or dirty.
Reads numbers more than words. Must understand every screen at first sight without training.

## 2. Tokens (starter; contrast checked, text pairs ≥ 7:1)

```css
:root {
  /* light */
  --bg: #F5F2EB;        /* warm paper */
  --surface: #FFFFFF;
  --ink: #16140F;       /* 16.5:1 on bg */
  --ink-2: #3F3B33;     /* 10:1 on bg — secondary text, never lighter */
  --line: #8C8576;      /* 3.3:1 — borders that carry meaning */
  --line-soft: #E3DED3; /* dividers only */
  --primary: #123A8C;   --on-primary: #FFFFFF;   /* 10.5:1 */
  --accent: #F5913F;    --on-accent: #16140F;    /* 7.9:1 — listening state, highlights; never as text on bg */
  --ok: #135C33;        --on-ok: #FFFFFF;        /* 8.1:1 */
  --warn-text: #7A4500;                          /* 7:1 on bg */
  --danger: #A3201A;    --on-danger: #FFFFFF;    /* 7.6:1 */
}
:root[data-theme="dark"] {
  --bg: #121110; --surface: #1D1B18; --ink: #F3EFE6; --ink-2: #CFC8BA; --line: #6E675A; --line-soft: #2C2924;
  --primary: #9DBBFF; --on-primary: #0B1A3A; --accent: #FF8B3D; --on-accent: #16140F;
  --ok: #6FD39A; --on-ok: #0B2414; --warn-text: #FFC76B; --danger: #FF8A80; --on-danger: #2A0806;
}
:root {
  /* type: system Roboto, sizes in rem so Android font scale applies; html font-size: 112.5% (=18px) */
  --font: system-ui, Roboto, "Segoe UI", sans-serif;
  --t-body: 1rem;        /* 18px */
  --t-small: 0.889rem;   /* 16px — minimum anywhere */
  --t-title: 1.333rem;   /* 24px, 600 */
  --t-display: 1.778rem; /* 32px, 700 — big numbers, totals, measures */
  --lh: 1.4;
  --num: tabular-nums;   /* font-variant-numeric on every number */
  /* space (4px grid) */
  --s1: 4px; --s2: 8px; --s3: 12px; --s4: 16px; --s5: 24px; --s6: 32px; --s7: 48px;
  /* radius: concentric rule — outer = inner + padding */
  --r-sm: 10px; --r-md: 16px; --r-lg: 24px; --r-full: 999px;
  /* targets */
  --tap: 56px; --tap-primary: 64px; --mic: 76px; --tabbar: 72px;
  /* motion */
  --d-fast: 120ms; --d-mid: 200ms; --d-slow: 280ms;
  --ease-out: cubic-bezier(0.2, 0, 0, 1); --ease-in: cubic-bezier(0.3, 0, 1, 1);
  --shadow-1: 0 1px 2px rgb(0 0 0 / 0.08), 0 2px 8px rgb(0 0 0 / 0.06);
}
```

Theme: follows the system; Settings can force light/dark. Verify Android font scale reaches the WebView
(`adb shell settings put system font_scale 1.3`); if it does not, set `WebSettings.textZoom` from
`Configuration.fontScale` in `MainActivity.kt`.

## 3. Layout and navigation
- Single column, 16 px side padding, equal edges. Content max width 560 px (tablets centre it).
- **TabBar** (bottom, 72 px, icon + label always visible): Oggi · Clienti · Lavori · Agenda · Archivio.
  "Lavori" contains Preventivi and Lavori as two segments.
- **MicButton**: 76 px circle, `--primary`, bottom-right above the TabBar, on every screen except Lock,
  Onboarding and full-screen editors (there it docks in the editor's action bar). Listening state: `--accent`
  ring + live transcript sheet.
- TopBar: back arrow (system Back also works), title, max one action.
- Lists: rows ≥ 64 px, primary line 18 px, secondary line 16 px `--ink-2`, one trailing action max.
- Sheets for quick edits (bottom, drag handle, `gestures` skill); full screens for long forms.
- Snackbar at the bottom above the mic, 4 s, one action max ("Annulla" after deletes).

## 4. Key components
- **BigButton**: 64 px, full width, label verb-first, optional leading icon 24 px. Variants: primary, secondary (outlined `--line`), danger. Pressed: `scale(0.98)` + darker, `--d-fast`.
- **ConfirmCard** (the most important component): title "Ho capito così:" · fields as label/value rows, values in `--t-display` when numeric · original transcript in `--ink-2` small, collapsible · three buttons: **Conferma** (primary, 64 px), **Correggi** (re-dictate, opens field picker), **Annulla** (text). Never auto-confirms. Never hides a number behind "…".
- **MeasureField**: two big numeric fields W × H, unit label always visible, keypad `inputmode="numeric"`, mic per field. Shows the value back formatted (`1.200 × 1.450 mm`).
- **StatusChip**: text + icon, never color alone. States of quotes and lavori have fixed icons.
- **EmptyState**: one sentence + one action ("Nessun cliente. Dimmi il nome del primo." + mic).
- **Offline banner**: thin, top, plain words: "Sei offline. Le note le salvo e le sistemo dopo."

## 5. Screens (descriptive wireframes)
- **Oggi**: date as he says it ("Lunedì 14 dicembre") · section "Appuntamenti" (time, client, place, Maps button) · "Da fare" (incl. late, marked with icon + "in ritardo") · "Preventivi in attesa" (client, days waiting, Chiama/WhatsApp) · "Lavori pronti senza data di posa" · "Documenti da recuperare". Empty sections are hidden. No charts.
- **Assistente** (sheet over any screen): live transcript big · thinking state · answer text · ConfirmCard when needed · history of the last turns (scroll up).
- **Cliente**: name big · 3 action buttons in a row (Chiama, WhatsApp, Naviga) · Nuovo preventivo · tabs-less sections: Lavori, Preventivi, Appuntamenti, Documenti, Note.
- **Scheda misure**: client + title · rows as cards (product, qty, W×H big, opening, glass, notes, photo) · "Aggiungi a voce" primary · "Manda al fornitore" at the bottom.
- **Preventivo**: header (number, client, state chip) · voci · manodopera · sconto · IVA picker · totals big · actions: Genera PDF, Manda su WhatsApp, Cambia stato.
- **Lavori**: four groups in fixed order (Da iniziare, In lavorazione, Pronti per la posa, Completati — last collapsed) · row shows client, type, date of posa or "senza data".
- **Archivio**: search field + filter chips (tipo) · rows with type icon, number, date, client/lavoro · "+" opens Fotocamera / Galleria / File.
- **Certificazioni**: per lavoro list with state chips and last log line · "Richiedi" button.
- **Lock**: app name, big "Sblocca" button that opens the biometric prompt immediately on show.

## 6. Motion
Default: none. Allowed: press feedback, sheet enter/exit (`--d-slow`, `--ease-out`), snackbar, mic
listening pulse (opacity/scale only, stops in `prefers-reduced-motion`), list item insert/remove
(`choreograph`, ≤ 3 items staggered 30 ms). Nothing on keyboard or high-frequency actions. Everything
interruptible.

## 7. Icons
Lucide via `better-icons`, stroke 2, 24 px (28 px in TabBar), `currentColor`. Inline SVG map in
`ui/Icon.svelte`, only the icons used (tree-shaken at build). Brand: WhatsApp and Google Maps from
`simple-icons`, in brand color, on the buttons that open those apps.

## 8. Quote PDF (graphics by Nicola)
Nicola designs `templates/preventivo/template.pdf` (A4, page 1 + continuation page) and gives field
positions in `layout.json` (see ARCHITECTURE §9 and `templates/preventivo/README.md`). The app never
changes his layout; it only fills fields.

## 9. Regole apprese
(`learn-taste` appends here: rule · why · date.)
