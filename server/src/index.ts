import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import acquistiRouter, { acquistiAstaRouter } from './routes/acquistiRoutes.js';
import asteRouter from './routes/asteRoutes.js';
import fantallenatoriRouter, { fantallenatoriAstaRouter } from './routes/fantallenatoriRoutes.js';
import giocatoriRouter, { giocatoriAstaRouter } from './routes/giocatoriRoutes.js';
import { HttpError } from './utils/HttpError.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/aste/:astaId/giocatori', giocatoriAstaRouter);
app.use('/api/aste/:astaId/fantallenatori', fantallenatoriAstaRouter);
app.use('/api/aste/:astaId/acquisti', acquistiAstaRouter);
app.use('/api/aste', asteRouter);
app.use('/api/giocatori', giocatoriRouter);
app.use('/api/fantallenatori', fantallenatoriRouter);
app.use('/api/acquisti', acquistiRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  const status =
    typeof err === 'object' && err !== null && 'status' in err && typeof err.status === 'number'
      ? err.status
      : 500;
  if (status >= 400 && status < 500) {
    res.status(status).json({ error: 'Richiesta non valida' });
    return;
  }

  console.error(err);
  res.status(500).json({ error: 'Errore interno del server' });
});

app.listen(PORT, () => {
  console.log(`Server in ascolto su http://localhost:${PORT}`);
});
