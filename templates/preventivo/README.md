# Modello grafico del preventivo

Lo disegna Nicola. L'app riempie solo i campi, non tocca la grafica.

## Cosa serve
1. `template.pdf` — A4 verticale (595 × 842 punti). **Pagina 1**: intestazione, dati cliente, area tabella, area totali, note/condizioni, firma. **Pagina 2** (facoltativa): pagina di continuazione per preventivi lunghi, con intestazione ridotta e area tabella più alta. Esporta da Figma/Illustrator in PDF, testi vettoriali o convertiti in tracciati, niente font mancanti.
2. Se vuoi un tuo font per i campi compilati: mettilo qui come `font-regular.ttf` / `font-bold.ttf` (licenza ok per incorporarlo). Senza file l'app usa Helvetica (ok per le lettere accentate italiane).
3. `layout.json` — dove vanno i campi. Coordinate in punti PDF, **origine in basso a sinistra**; `y` è la linea di base del testo. Se non hai voglia di misurare, lascia fare all'agente (vedi docs/KICKOFF.md, "Prompt per la grafica del preventivo") e poi rifinisci dalla pagina `#/dev/pdf` dell'app in modalità sviluppo.

## Campi disponibili
`numero`, `data`, `validoFinoA`, `cliente.nome`, `cliente.indirizzo`, `cliente.telefono`, `cliente.piva`,
`lavoro.titolo`, `lavoro.indirizzoPosa`, `business.*` (dati della ditta da config/local), `note`,
tabella righe (`descrizione`, `quantita`, `misure`, `prezzo`, `importo`), totali (`imponibile`, `sconto`,
`manodopera`, `iva`, `totale`), `pagina` (es. "1/2").

Finché il modello non c'è, `scripts/gen-template-placeholder.mjs` ne genera uno neutro.
