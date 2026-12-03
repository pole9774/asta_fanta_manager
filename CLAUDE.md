# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Regole di lavoro

- Rispondi sempre in **italiano**.
- **Non fare mai `git commit` né `git push`**: li fa sempre l'utente, a mano. Limitati a modificare i file.
- L'utente lavora su due PC (Windows, stessa versione di Node): non affidarti a stato locale non versionato.

## Il progetto

Web app per gestire aste del fantacalcio: l'utente crea più aste e per ciascuna ha l'elenco dei giocatori
acquistabili e traccia gli acquisti dei fantallenatori partecipanti. Al momento esiste solo lo scheletro
(endpoint `GET /api/health` e una pagina che lo interroga).

## Struttura

Due progetti npm **separati e indipendenti**, senza `package.json` né workspaces nella root: ogni comando npm va
lanciato dentro `server/` o `client/`, e le dipendenze si installano separatamente (`npm ci` in ciascuna cartella).

- `server/` — Express 5 + cors, TypeScript, ESM (`"type": "module"`). Entry point `src/index.ts`, porta 3001
  (`PORT` da variabile d'ambiente). In sviluppo gira con `tsx watch`, in produzione si compila con `tsc` in `dist/`.
- `client/` — Vite + React 19, TypeScript (template `react-ts`), dev server sulla porta 5173.

Collegamento client ↔ server: il client chiama il server direttamente (nessun proxy Vite) usando
`import.meta.env.VITE_API_URL`, definita in `client/.env.development`. Il server abilita CORS solo per
`http://localhost:5173` (`server/src/index.ts`): se cambia la porta o l'origine del client vanno aggiornati entrambi.

## Comandi

| Dove      | Comando             | Cosa fa                                             |
|-----------|---------------------|-----------------------------------------------------|
| `server/` | `npm run dev`       | server con riavvio automatico (tsx)                 |
| `server/` | `npm run typecheck` | `tsc --noEmit`                                      |
| `server/` | `npm run build`     | compila in `server/dist`                            |
| `server/` | `npm start`         | avvia `dist/index.js`                               |
| `client/` | `npm run dev`       | dev server Vite                                     |
| `client/` | `npm run build`     | `tsc -b` (controllo tipi) + build Vite in `client/dist` |
| `client/` | `npm run lint`      | oxlint (non ESLint), config in `client/.oxlintrc.json` |

Non c'è ancora nessun framework di test. Per verificare una modifica: `npm run typecheck` nel server,
`npm run build` e `npm run lint` nel client.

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
