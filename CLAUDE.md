# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Regole di lavoro

- Rispondi sempre in **italiano**.
- **Non fare mai `git commit` né `git push`**: li fa sempre l'utente, a mano. Limitati a modificare i file.
- L'utente lavora su due PC (Windows, stessa versione di Node): non affidarti a stato locale non versionato.

## Il progetto

Web app per gestire aste del fantacalcio: l'utente crea più aste e per ciascuna ha l'elenco dei giocatori
acquistabili e traccia gli acquisti dei fantallenatori partecipanti. Al momento esistono lo scheletro
(endpoint `GET /api/health`), il database, nel client l'elenco delle aste e la pagina dell'asta con l'elenco dei
giocatori, e gli endpoint delle aste:
`GET /api/aste`, `GET /api/aste/:id`, `POST /api/aste`, `PATCH /api/aste/:id` (nome e/o `nFantallenatori`; il tipo
non è modificabile e `nFantallenatori` non può scendere sotto i fantallenatori già iscritti → 409).
Giocatori: `GET /api/aste/:astaId/giocatori?ruolo=X` (classificati e non, **senza ordinamento**: lo fa il client),
`POST /api/aste/:astaId/giocatori` (`nome`, `squadra`, `note` facoltative; nel classic `ruolo` P/D/C/A, nel mantra
`ruoloMantra` con 1–3 ruoli separati da "/", e l'altro campo non va mandato → 400; risponde `201` con **un array**: una
riga nel classic, una per ruolo nel mantra; nasce non classificato; 409 se il nome è già usato nell'asta),
`PUT /api/giocatori/:id/classificato` (`{ classificato: boolean }`), `PUT /api/giocatori/:id/index-ruolo` (solo per
i classificati, altrimenti 409), `PATCH /api/giocatori/:id` (`squadra` e/o `note`, su tutte le righe del nome;
risponde con la riga `:id`). I due route che cambiano `index_ruolo` rispondono con tutti i giocatori di quel ruolo,
perché cambiano anche gli altri.
Importazioni (una transazione, `200` con l'esito): `POST /api/aste/:astaId/giocatori/importa`
(`{ giocatori: [{ nome, squadra, ruolo, ruoloMantra }] }`, fino a 5000; usa `ruolo` nel classic e `ruoloMantra` nel
mantra, salta i nomi già presenti, mette in `scartati` con il motivo quelli con un ruolo non valido →
`{ importati, giaPresenti, scartati }`) e `POST /api/aste/:astaId/giocatori/importa-note` (`{ note: [{ nome, note }] }`:
scrive la nota su tutte le righe del nome solo se è vuota → `{ aggiornati, giaConNote, nonTrovati }`).
Fantallenatori: `GET /api/aste/:astaId/fantallenatori` (ordinati per `id`), `POST /api/aste/:astaId/fantallenatori`
(409 se l'asta ha già `nFantallenatori` iscritti o il nome è già usato nell'asta), `PATCH /api/fantallenatori/:id`
(nome, `maxCrediti` e posti per ruolo; 409 per nome duplicato). JSON piatto come le colonne: `maxCrediti`,
`classicP/D/C/A`, `mantraPMin/PMax/MovMin/MovMax`; un minimo mantra sopra il suo massimo → 400.
Acquisti: `GET /api/aste/:astaId/acquisti` (una riga per acquisto con i dati del giocatore: `id, astaId, giocatoreId,
fantallenatoreId, crediti, nome, squadra, ruolo, ruoloMantra`), `POST /api/aste/:astaId/acquisti` (`giocatoreId`,
`fantallenatoreId`, `crediti`; 404 se giocatore o fantallenatore non sono di quell'asta), `PATCH /api/acquisti/:id`
(riassegna: `fantallenatoreId` e/o `crediti`), `DELETE /api/acquisti/:id` (204). Le regole della rosa → 409.
Cancellazioni (204, oppure 409 se bloccate): `DELETE /api/aste/:id` solo se l'asta non ha giocatori né fantallenatori,
`DELETE /api/fantallenatori/:id` solo se non ha acquisti, `DELETE /api/giocatori/:id` solo se il giocatore (cioè il
suo nome) non è acquistato, e cancella tutte le righe con quel nome.

## Struttura

Due progetti npm **separati e indipendenti**, senza `package.json` né workspaces nella root: ogni comando npm va
lanciato dentro `server/` o `client/`, e le dipendenze si installano separatamente (`npm ci` in ciascuna cartella).

- `server/` — Express 5 + cors, TypeScript, ESM (`"type": "module"`). Entry point `src/index.ts`, porta 3001
  (`PORT` da variabile d'ambiente). In sviluppo gira con `tsx watch`, in produzione si compila con `tsc` in `dist/`.
- `client/` — Vite + React 19, TypeScript (template `react-ts`), dev server sulla porta 5173. Routing con
  `react-router` (v8, modalità dichiarativa) e stili con Tailwind CSS v4.

Collegamento client ↔ server: il client chiama il server direttamente (nessun proxy Vite) usando
`import.meta.env.VITE_API_URL`, definita in `client/.env.development`. Il server abilita CORS solo per
`http://localhost:5173` (`server/src/index.ts`): se cambia la porta o l'origine del client vanno aggiornati entrambi.

## Database

SQLite tramite `better-sqlite3` (API sincrona, modulo nativo). File coinvolti, tutti in `server/`:

- `src/db/createDB.sql` — unica fonte dello schema (`Aste`, `Giocatori`, `Fantallenatori`, `Acquistati`). Fa
  `DROP` + `CREATE`: per cambiare lo schema si modifica questo file e si rilancia `npm run db:reset`; non ci sono
  migrazioni.
- `src/db/db.ts` — apre l'unica connessione condivisa (`export default db`) e attiva `PRAGMA foreign_keys = ON`;
  il resto del server deve importare da qui, mai aprire un'altra connessione.
- `src/db/resetDB.ts` — esegue `createDB.sql`; gira solo con tsx da `src/` (`tsc` non copia il `.sql` in `dist/`).
- `data/asta.db` — il database, **versionato su git** per portare le aste tra i due PC (`*.db binary` in
  `.gitattributes`). Quindi: niente modalità WAL (il `.db` committato sarebbe incompleto), non lanciare
  `db:reset` sul DB reale senza che l'utente lo chieda. Per le prove si usa un DB `:memory:` con lo stesso schema
  oppure una copia del file, passata al server con la variabile d'ambiente `DB_PATH` (letta da `db.ts`).

Vincoli da rispettare nel codice:

- Le chiavi esterne hanno `ON DELETE CASCADE`: cancellare un'asta elimina giocatori, fantallenatori e acquisti.
- `Giocatori.acquistato` (0/1) duplica l'informazione di `Acquistati`: ogni acquisto o annullamento aggiorna
  entrambe le tabelle nella stessa `db.transaction(...)`. Il cascade dalla cancellazione di un fantallenatore
  eliminerebbe i suoi acquisti senza rimettere `acquistato` a 0: per questo i route di cancellazione rifiutano (409)
  aste, fantallenatori e giocatori che hanno ancora dati collegati, e il cascade oggi non scatta mai.
- Un giocatore è identificato dal **nome** dentro l'asta: nel mantra può avere più righe in `Giocatori` (una per
  ruolo). L'acquisto riguarda una riga, ma `acquistato` si aggiorna su **tutte le righe con quel nome**
  (`setAcquistatoByNome`), e un nome già presente in `Acquistati` (la fonte di verità, non il flag) non si ricompra.
  Allo stesso modo creazione (una riga per ruolo, `ruolo` = il singolo ruolo e `ruolo_mantra` = tutti, es. "Dc/Dd"),
  modifica di squadra e note, e cancellazione valgono per **tutte le righe con quel nome**; posizione e classificato
  restano per riga, cioè per ruolo.
- Regole della rosa (`acquistiService.verificaRosa`, usata da acquisto, riassegnazione e PATCH del fantallenatore):
  - classic: posti per `ruolo` P/D/C/A (maiuscole/minuscole indifferenti), un altro ruolo → 409;
  - mantra: portiere se `ruolo` è P, altrimenti movimento; si controllano solo i massimi;
  - crediti: `spesi + posti da riempire ≤ maxCrediti`, cioè 1 credito di riserva per ogni posto ancora da riempire.
    Posti da riempire: classic Σ(`classicX` − acquistati), mantra quelli mancanti per arrivare ai **minimi**.
- `Giocatori.index_ruolo` è l'ordine di appetibilità dentro `asta_id` + `ruolo` (mai `ruolo_mantra`, anche nelle aste
  mantra). `NULL` = giocatore **non classificato** (stato iniziale alla creazione); i classificati hanno valori 1..n
  senza buchi. Classificare mette in fondo (n + 1), declassificare rimette a `NULL` e fa scalare quelli dopo, uno
  spostamento fa scalare quelli in mezzo, cancellare un classificato fa scalare quelli dopo (`giocatoriService`).
  `ruolo` e `ruolo_mantra` sono testo senza `CHECK` nel DB, ma la creazione accetta solo i ruoli di
  `server/src/utils/ruoli.ts` (classic P/D/C/A; mantra P, Dc, Dd, Ds, B, M, E, C, T, W, A, Pc), normalizzati
  (maiuscole/minuscole, ruoli mantra nell'ordine della lista; "Por", come nei file di Fantacalcio, diventa "P"). Il
  client ne ha una copia in `client/src/utils/ruoli.ts`.
- `Acquistati.giocatore_id` è `UNIQUE` (un giocatore si compra una volta), `Fantallenatori` è `UNIQUE (asta_id, nome)`,
  `Aste.tipo` è `'classic'` o `'mantra'`. Gli altri `CHECK` sono in `createDB.sql`.

## API

Ogni risorsa (es. le aste) è divisa in livelli dentro `server/src/`, uno per cartella:

- `dao/<risorsa>Dao.ts` — solo SQL. Esporta i tipi della risorsa e funzioni sincrone che li restituiscono.
  I nomi sono **camelCase** nel JSON e snake_case nel DB: la conversione si fa nella query con alias
  (`n_fantallenatori AS nFantallenatori`) e il tipo va passato a `db.prepare<Parametri, Risultato>(...)`.
- `services/<risorsa>Service.ts` — **solo** per le risorse con logica di business (es. acquisti: crediti residui,
  posti per ruolo, transazioni su più tabelle). Funzioni con dati in ingresso e in uscita, senza `req`/`res` e
  senza SQL: chiamano uno o più DAO e aprono qui le transazioni (`db.transaction`). Si crea solo la funzione che
  ha logica: per le operazioni semplici il controller chiama direttamente il DAO, senza funzioni passacarte
  (es. `asteService.ts` contiene solo `updateAsta`, con il controllo sui fantallenatori iscritti, e `deleteAsta`;
  `giocatoriService.ts` `createGiocatore`, `updateGiocatore`, `spostaGiocatore`, `setClassificato`,
  `deleteGiocatore`, `importaGiocatori` e `importaNote`; `fantallenatoriService.ts` ha
  create, update e delete, con limite di iscritti, nome unico nell'asta e minimi ≤ massimi mantra, controllati sui
  valori uniti a quelli salvati, più `verificaRosa` sugli acquisti già fatti; `acquistiService.ts` ha create, update,
  delete e `verificaRosa`). Le cancellazioni vanno sempre nel service: leggono (404), controllano (409), cancellano,
  e il controller risponde `204` senza corpo. I duplicati si controllano con una query prima di scrivere, non interpretando l'errore `UNIQUE`.
- `controllers/<risorsa>Controller.ts` — legge `req`, chiama il service (o il DAO), scrive `res`. Niente SQL.
- `routes/<risorsa>Routes.ts` — un `Router` che associa i path ai controller; viene montato in `index.ts` con
  `app.use('/api/<risorsa>', router)`. Qui stanno anche le regole di validazione. Le operazioni su una risorsa
  figlia di un'asta (elenco, creazione) usano un secondo router con `Router({ mergeParams: true })`, montato su
  `/api/aste/:astaId/<risorsa>`; quelle sul singolo elemento stanno su `/api/<risorsa>/:id`
  (es. `giocatoriRoutes.ts` esporta `giocatoriAstaRouter` e il router di default; `fantallenatoriRoutes.ts` uguale).

Validazione dell'input con **express-validator**:

- Nel file delle route: le catene `body(...)` / `param(...)`, poi il middleware `validate`
  (`middlewares/validate.ts`), poi il controller. Se una regola fallisce, `validate` risponde `400 { error: 'Dati non
  validi', dettagli: [{ campo, messaggio }] }`. I messaggi sono in italiano; `body(campo, messaggio)` imposta il
  messaggio di tutta la catena.
- Le regole usate da più route sono **funzioni** che restituiscono una catena nuova (`regolaNome()`,
  `regolaIdAsta()`...), mai costanti condivise: `.optional()` e simili modificano la catena su cui sono chiamati.
  Quelle condivise tra più file di route stanno in `routes/regole.ts` (`regolaTestoObbligatorio`, `regolaNome`,
  `regolaIntero`).
- Con molti campi (es. fantallenatori) il DAO usa i parametri con nome di better-sqlite3 (`@nome`) con un oggetto
  che contiene **solo** le chiavi usate nella query.
- Gli id nel path si validano con `param('id', ...).isInt({ min: 1 }).toInt()`.
- PATCH (modifica parziale): regole con `.optional()` (campo assente ammesso, `null` rifiutato), `oneOf([...])` per
  chiedere almeno un campo, `body('<campo>').not().exists()` per rifiutare i campi non modificabili.
- Nel controller i dati si leggono con `matchedData(req)`, mai da `req.body`: contiene solo i campi validati, già
  ripuliti (`trim`, `toInt`).
- **Insidia**: `isIn`, `isInt` e gli altri validatori standard controllano **ogni elemento** se il valore è un
  array, quindi `["classic"]` o `[5, 7]` passerebbero. Ogni catena deve iniziare con `.isString().bail()` (campi
  testo) o `.not().isArray().bail()` (campi numerici).

Risposte: `201` con l'oggetto creato e `200` con l'oggetto modificato (letti con `INSERT/UPDATE ... RETURNING` nel
DAO), `400` per input non validi, `404` se la risorsa non esiste, `409` se una regola di business è violata.

Errori: per quelli previsti (404, 409) controller e service lanciano `new HttpError(status, messaggio)`
(`utils/HttpError.ts`). Non servono `try/catch`: better-sqlite3 è sincrono ed Express 5 passa le eccezioni al
middleware di errore finale in `index.ts`, che risponde:

- `HttpError` → il suo status con `{ error: messaggio }`;
- errori 4xx generati da Express stesso (es. JSON malformato) → il loro status, `{ error: 'Richiesta non valida' }`;
- tutto il resto → `500 { error: 'Errore interno del server' }`, e l'errore viene loggato.

Un `HttpError` lanciato dentro `db.transaction(...)` annulla anche le modifiche fatte fino a quel punto.

## Client: modulo API

Tutte le chiamate al server passano da `client/src/api/` (i componenti importano da `'./api'`, mai `fetch` diretto):

- `http.ts` — `richiesta()` con le scorciatoie `get/post/put/patch/del`: aggiunge `VITE_API_URL` + `/api`, manda il
  body come JSON, restituisce il JSON (o `undefined` per i `204`). Se la risposta non è ok lancia **`ApiError`**
  con `status` (0 = server non raggiungibile), `message` (il testo `error` del server, già in italiano) e
  `dettagli` (`[{ campo, messaggio }]` per i 400 di validazione). Nei componenti: `try/catch` +
  `e instanceof ApiError`; per il testo da mostrare c'è `testoErrore(e)` in `utils/errori.ts` (usa i `dettagli` se
  ci sono, perché per i 400 `message` è solo "Dati non validi").
- `types.ts` — **copia** dei tipi JSON del server (i due progetti sono separati): quando cambia un endpoint o un DAO
  del server, va aggiornato anche questo file.
- Un file per risorsa (`aste.ts`, `giocatori.ts`, `fantallenatori.ts`, `acquisti.ts`, `health.ts`) con una funzione
  per endpoint; `index.ts` riesporta tutto.

## Client: pagine e stile

- Routing: `<BrowserRouter>` in `main.tsx`; le `<Routes>` e il layout comune (intestazione + contenitore) stanno in
  `App.tsx`. Route attuali: `/` → `pages/ListaAste.tsx` (elenco, creazione nel popup "Nuova asta", modifica in riga
  ed eliminazione delle aste), `/aste/:id` → `pages/PaginaAsta.tsx`, il resto → `/`. Gli import vengono da
  `'react-router'` (non esiste più `react-router-dom`).
- `PaginaAsta` è il layout dell'asta: carica una volta asta, fantallenatori e acquisti, mostra le schede (`NavLink`) e
  passa dati e callback alle route figlie con `<Outlet context>`; le schede li leggono con `useContestoAsta()`
  (`utils/contestoAsta.ts`). Figlie: index → `pages/SchedaGiocatori.tsx` (`ElencoGiocatori`), `fantallenatori` →
  `pages/SchedaFantallenatori.tsx`. Il link Giocatori riporta all'ultimo ruolo scelto. `App.tsx` (con `useMatch`)
  regola la larghezza di intestazione e contenuto: nessun massimo sulla scheda Fantallenatori, `max-w-7xl` da `xl`
  sulla scheda Giocatori (per far posto al riepilogo), `max-w-6xl` altrove.
- Scheda Fantallenatori: una colonna per fantallenatore (`components/ColonnaFantallenatore.tsx`) in una griglia
  `repeat(N, minmax(6rem, 1fr))`, pensata per stare **senza scroll orizzontale su un laptop anche con 12 colonne**
  (sul telefono scorre la griglia): righe di una sola riga (nome troncato con `title`, logo della squadra, ruoli, crediti). In testa
  residui, massimo per il prossimo acquisto e conteggi per ruolo, calcolati da `utils/rose.ts` (`statoRosa`), che
  **ripete le regole di `acquistiService.verificaRosa`**: se cambiano nel server, va aggiornato. Popup:
  `FormFantallenatore` (creazione, con i valori dell'ultimo fantallenatore, e modifica, con Elimina solo senza
  acquisti; dal nome in testa alla colonna) e `FormAcquisto` (dal clic su una riga: riassegna fantallenatore e/o
  crediti, annulla l'acquisto). "Esporta acquisti" (accanto a "+ Nuovo fantallenatore") scarica `<nome_asta>.txt`
  (spazi e caratteri non ammessi → `_`), generato nel client da `utils/esporta.ts` senza chiamate al server: un
  blocco per fantallenatore (spesi e residui da `statoRosa`, righe in ordine `ordinaRosa`) con colonne allineate.
- Intestazione della colonna e riepilogo usano gli stessi componenti: `CreditiRosa` (residui con l'icona
  `public/dollar.png` al posto di "cr", poi "· max 290" o "· rosa completa") e `ConteggiRosa` (badge per ruolo, pieni
  quando il ruolo è completo).
- Riepilogo dei fantallenatori nella scheda Giocatori (`components/RiepilogoFantallenatori.tsx`, dati dal contesto,
  quindi si aggiorna subito dopo un Assegna): una voce su due righe per fantallenatore (nome e crediti, poi i
  conteggi) e il link "Rose →". Da `xl` sta a destra della lista, largo `w-72` e `sticky`; sotto `xl` va sopra la
  lista (`order-first`), a griglia `auto-fill` con colonne strette (minimo 9.5rem) per occupare poche righe.
- Scheda Giocatori (`components/ElencoGiocatori.tsx`): un ruolo alla volta, scelto dal menu e salvato nell'URL
  (`?ruolo=D`, con `replace`); prima i classificati per `indexRuolo`, poi i non classificati per squadra e nome
  (`utils/giocatori.ts`). I classificati si riordinano con **dnd-kit** (`@dnd-kit/core` + `sortable`): solo dalla
  maniglia (sul bordo destro della riga), con mouse, touch e tastiera;
  l'ordine si aggiorna subito e si ripristina se il server risponde con un
  errore. Le righe (`RigaGiocatore`, e `RigaGiocatoreOrdinabile` per i classificati) mostrano su una riga ruoli,
  stemma della squadra (il nome della squadra è nel `title`) e nome, e al centro le note; hanno Classifica, Modifica
  (in riga: squadra e note) e Assegna (popup `FormAssegna` → acquisto). Declassifica ed Elimina compaiono **solo durante la modifica**. Gli acquistati hanno
  lo sfondo grigio e il contenuto sbiadito, con un'etichetta grigia (fantallenatore e crediti) accanto al nome. Creazione nel popup `FormNuovoGiocatore`. Loghi delle squadre in
  `public/teams/<Squadra>.png` (`utils/squadre.ts`, con `default.png` se manca): la squadra è testo libero, i loghi
  sono suggerimenti nel `<datalist>`. Chi aggiunge un logo deve aggiungere la squadra anche a `SQUADRE`; il confronto
  con la squadra scritta ignora maiuscole e minuscole.
- Importazione da Excel (pulsanti nella scheda Giocatori, popup `FormImportaGiocatori` e `FormImportaStatistiche`,
  esito in `EsitoImportazione`): il file si legge **nel client** con `read-excel-file` (caricata con `import()`
  dinamico, solo quando serve) in `utils/excel.ts`, e al server va il JSON. Gli errori sul file sono `ErroreFile`
  (`utils/errori.ts`), mostrati da `testoErrore`. Esempi dei due file in `client/docs`.
  - Lista calciatori (primo foglio, intestazione nella riga 1): B nome, C `*` = fuori lista (non si importa), D
    squadra, F ruolo classic, G ruolo mantra.
  - Statistiche (primo foglio "Tutti", intestazione nelle righe 1–2): B ruolo classic, D nome, F pv, G mv, H fm, I gol,
    J gol subiti, O assist. Nota: portieri `Stagione 2026-27: 13pv 10gs - 6.50mv 5.96fm`, gli altri
    `Stagione 2026-27: 9pv 3g 1a - 5.94mv 6.89fm` (anche con 0 pv). La stagione è un testo obbligatorio, precompilato
    dal nome del file (`..._2026_27.xlsx` → `2026-27`).
  - Dopo un'importazione `ElencoGiocatori` ricarica il ruolo corrente (contatore `versione` nelle dipendenze del GET).
- Cartelle: `pages/` una pagina per route, `components/` i pezzi riusabili (form, righe, `Modale`, `BadgeTipo`,
  `SelettoreTema`...), `utils/` le funzioni e costanti non-componente (la regola oxlint
  `react/only-export-components` vuole che un `.tsx` esporti solo componenti).
- Popup: i form di creazione si aprono in `components/Modale.tsx` (`aperta`, `titolo`, `onChiudi`), basato sul
  `<dialog>` nativo con `showModal()`: sfondo, focus intrappolato ed Esc li gestisce il browser; si chiude anche con
  "×" e con un clic sullo sfondo. Il contenuto viene **smontato alla chiusura**, quindi il form non ha logica di reset;
  all'apertura `Modale` dà il focus al primo campo (l'`autoFocus` di React non funziona: scatta a dialog chiuso).
  Il form riceve `onCreata` (o simile) e `onAnnulla`, e chi lo apre chiude il popup in entrambi i casi.
- Tailwind v4 con il plugin `@tailwindcss/vite` in `vite.config.ts` e `@import 'tailwindcss';` in `index.css`:
  niente `tailwind.config.js` né PostCSS. Solo classi utility nel JSX, palette `slate`. Le classi ripetute (card e
  riquadro senza padding, input, etichetta, pulsanti primario/secondario/pericolo anche in versione `Piccolo`, errore,
  segmenti del tema, colori dei tipi d'asta) sono in `utils/classi.ts`. Due utility in conflitto sulla stessa proprietà
  (es. `p-4` e `p-0`) non si sovrascrivono in modo affidabile: serve una variante senza la classe da cambiare.
- Colori dei ruoli: in `utils/ruoli.ts` (`stileRuolo(tipo, ruolo)` → `pieno` per badge e ruolo selezionato, `leggero`
  per i non selezionati), RGB scelti dall'utente e diversi tra classic e mantra (es. la C), testo bianco. Sono
  **uguali nei due temi**, quindi senza `dark:`. Usati nei badge delle righe, nel menu dei ruoli e nelle scelte di
  ruolo del popup "Nuovo giocatore". Le classi con valori arbitrari (`bg-[rgb(255,214,0)]`) vanno scritte per intero
  nel sorgente: Tailwind non vede quelle composte a runtime.
- Temi chiaro e scuro: `dark:` dipende dalla classe `dark` su `<html>` (`@custom-variant dark` in `index.css`), non
  direttamente da `prefers-color-scheme`. **Ogni nuova classe di colore va scritta con la sua variante `dark:`**
  (sfondo pagina `slate-900`, card `slate-800`, bordi `slate-700`, testo secondario `slate-400`). Il selettore
  Chiaro/Scuro/Sistema (`components/SelettoreTema.tsx`) salva la scelta in `localStorage.tema` (assente = sistema,
  che segue i cambi del sistema operativo dal vivo). La logica sta in due posti da tenere allineati:
  `utils/tema.ts` e lo script in linea nel `<head>` di `index.html`, che applica il tema prima del primo disegno.
- Dopo una creazione/modifica/cancellazione le pagine aggiornano lo stato locale con l'oggetto restituito dal server,
  senza rifare il `GET`. Le conferme di cancellazione usano `window.confirm`.

Per provare il client senza toccare il DB reale: server con `PORT=3002 DB_PATH=<copia>` e Vite con
`VITE_API_URL=http://localhost:3002` sulla 5173 (l'unica origine ammessa dal CORS; la variabile d'ambiente vince su
`.env.development`).

## Comandi

| Dove      | Comando             | Cosa fa                                             |
|-----------|---------------------|-----------------------------------------------------|
| `server/` | `npm run dev`       | server con riavvio automatico (tsx)                 |
| `server/` | `npm run typecheck` | `tsc --noEmit`                                      |
| `server/` | `npm run build`     | compila in `server/dist`                            |
| `server/` | `npm start`         | avvia `dist/index.js`                               |
| `server/` | `npm run db:reset`  | ricrea le tabelle da `createDB.sql`: **cancella tutti i dati** |
| `client/` | `npm run dev`       | dev server Vite                                     |
| `client/` | `npm run build`     | `tsc -b` (controllo tipi) + build Vite in `client/dist` |
| `client/` | `npm run lint`      | oxlint (non ESLint), config in `client/.oxlintrc.json` |

Non c'è ancora nessun framework di test. Per verificare una modifica: `npm run typecheck` nel server,
`npm run build` e `npm run lint` nel client.

Prima di un `git pull` o di un cambio di branch il server va fermato: su Windows `asta.db` resta bloccato mentre è
aperto.

## Insidie di TypeScript

- **Server** (`"module": "nodenext"`): gli import relativi di file propri vanno scritti con estensione `.js`
  anche se il sorgente è `.ts` (es. `import { router } from './routes/aste.js'`).
- **Server**: Express 5, non 4. Gli errori lanciati da handler `async` arrivano da soli al middleware di errore, e la
  sintassi dei path è cambiata (wildcard con nome, es. `/*splat`).
- **Client** (`tsconfig.app.json`): `erasableSyntaxOnly` vieta `enum`, `namespace` e parameter properties nelle
  classi; `verbatimModuleSyntax` richiede `import type` per gli import di soli tipi; `noUnusedLocals` e
  `noUnusedParameters` fanno fallire la build.

## Stile

Indentazione a 2 spazi e fine riga LF (`.editorconfig`, `.gitattributes`). Apici singoli ovunque; il server usa il
punto e virgola, il client no (stile del template Vite).

Niente commenti nel codice: se ne scrive uno solo quando un passaggio sarebbe davvero incomprensibile senza. Le
spiegazioni utili (regole da tenere allineate, scelte non ovvie) vanno in questo file.
