# Certificazioni vetri (DoP) — analisi e piano

Priority feature of the brief. Supplier today: **Cristal Sud** (glass). Their documents (DoP, the
glass declarations of performance) are published on a portal built on Lisec software.

## 1. What is known (from a previous assisted session, December 2026)
- [V] Portal: `cristalsud.lisec-sw.com` (seen over `http://`; HTTPS not yet tested). Path inside: *Stampa DoP → Richiama da documento*, with three tabs: **Ordine**, **DDT**, **Fattura**.
- [V] Search fields accept **numbers only** ("Valore accettato di tipo numerico" on slashes).
- [V] Each search is asynchronous (XHR to `/it/admin/jecom_prints/xhr_async_{order|ddt|invoice}_call`, POST form-encoded with `X-Requested-With: XMLHttpRequest`) and takes **30–40 s**; searches run one at a time.
- [V] Plain form POSTs returned empty results: only the page's own controls (real clicks) or its XHR behave correctly.
- [V] 12 DDT numbers of the father and several order numbers were tried in every format: **all "not found"**; "Stato ordini" showed no documents 2020–2026 for the account. Nicola has the list of numbers tested.
- [I] Most likely the portal has no documents loaded for this customer account, or they are filed under another code. **This must be clarified with Cristal Sud before any automation** (OPEN-QUESTIONS Q1).

## 2. Options evaluated
| Option | Verdict |
|---|---|
| Official API / export from the supplier | Unknown. Ask Cristal Sud (Q1). Best if it exists. |
| Browser automation of the portal | Possible only inside the user's own logged-in session, real clicks, no CAPTCHA bypass, terms permitting (Q2). Fragile: selectors change. Useless while the portal returns nothing. |
| Document intelligence (OCR/AI on DDT and certificates) | No (D19, D21): no cloud AI. The user types the few fields that matter (DDT number, date, composition) while looking at the PDF; the app matches them. On-device OCR can be reconsidered later if typing proves too slow. |
| Hybrid | **Chosen.** Assisted manual first, automation later behind a switch. |

## 3. Flow in the app

**Livello 1 (M9, always available)**
1. In a lavoro or in Certificazioni: *Richiedi certificazione* → the number comes from the archived DDT/fattura (typed when it was archived), dictation, or typing.
2. Choose the method:
   - **Email al fornitore**: prefilled from `config.suppliers[].certificateRequest` template, e.g. *"Buongiorno, vi chiedo le dichiarazioni di prestazione (DoP) dei vetri del DDT n. {ddt} del {data}{, ordine n. {ordine}}. Grazie, {firma}"* → opens the mail app (user sends).
   - **Portale (assistito)**: opens `PortalActivity` on the configured URL. The user logs in himself. A top bar shows the numbers to search with copy buttons and a short guide ("Stampa DoP → Richiama da documento → scheda DDT"). When a PDF is downloaded, `DownloadListener` hands it to the app.
   - **Ho già il PDF**: from WhatsApp/email via "Condividi con GI4NNY", or from files.
3. The user opens the PDF and types the fields (with big fields and the PDF above): DDT/order/invoice number, date, product code, glass composition (e.g. 4/16/4 BE), dimensions, quantity. Until he does, it waits in "Da sistemare".
4. **Match check** against the DDT and the lavoro's scheda misure:
   - all match → state *verificata* after the user taps *Archivia*;
   - some differ → *discordante*, differences listed side by side, user decides (archive anyway / request again);
   - nothing found → *non trovata*, with the next step suggested (email, call the supplier).
5. Dedup: same sha256 or same certificate number + DDT → "Ce l'hai già" with a link.
6. Every step appends to `Certificazione.log`.

**Livello 2 (only if Q1, Q2, Q3 are answered yes)**
- Portal steps described in `config/portals/lisec.json` (URLs, selectors, wait conditions, timeouts), not in code, so a portal change is fixed by editing JSON.
- After the user is logged in: navigate, choose the tab, fill the number, click search, wait up to 60 s for the result element, click download, capture the PDF. One search at a time, ≥ 5 s between searches, stop and hand back control on any unexpected page (login, CAPTCHA, error).
- Optional later (Livello 3): store portal credentials in secure storage and autofill only after a biometric confirmation, never typed by the app without the user seeing it.

## 4. Data to keep per certificate
DDT/fattura/ordine number, document date, glass dimensions, composition, product id, client, lavoro, file,
state, log. The matching never links automatically without the user's confirmation.
