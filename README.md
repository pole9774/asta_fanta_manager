# Asta Fanta Manager

Architettura client-server, tutto in TypeScript:

- `server/` — API con Express 5 e cors
- `client/` — interfaccia con Vite e React

Sono due progetti npm separati, ognuno con il suo `package.json`.

## Requisiti

- Node.js 24 (versione esatta in `.nvmrc`)

## Installazione

Dopo il clone (o dopo un pull che cambia le dipendenze), in entrambe le cartelle:

```powershell
cd server; npm ci
```

```powershell
cd client; npm ci
```

## Sviluppo

Avvia server e client in due terminali separati:

```powershell
cd server; npm run dev
```

```powershell
cd client; npm run dev
```

- Server: http://localhost:3001
- Client: http://localhost:5173

L'indirizzo del server usato dal client è in `client/.env.development` (`VITE_API_URL`).

## Script utili

| Cartella  | Comando             | Cosa fa                                      |
|-----------|---------------------|----------------------------------------------|
| `server/` | `npm run dev`       | avvia il server con riavvio automatico (tsx) |
| `server/` | `npm run typecheck` | controlla i tipi senza compilare             |
| `server/` | `npm run build`     | compila in `server/dist`                     |
| `server/` | `npm start`         | avvia la versione compilata                  |
| `client/` | `npm run dev`       | avvia il dev server di Vite                  |
| `client/` | `npm run build`     | controlla i tipi e crea la build in `client/dist` |
| `client/` | `npm run lint`      | lint con oxlint                              |
