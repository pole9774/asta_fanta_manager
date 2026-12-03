import type { NextFunction, Request, Response } from 'express';
import { validationResult } from 'express-validator';

// Da mettere dopo le regole di express-validator: se qualche regola fallisce risponde 400 con i dettagli
export function validate(req: Request, res: Response, next: NextFunction) {
  const errori = validationResult(req);

  if (!errori.isEmpty()) {
    res.status(400).json({
      error: 'Dati non validi',
      dettagli: errori.array().map((e) => ({
        campo: e.type === 'field' ? e.path : null,
        messaggio: e.msg,
      })),
    });
    return;
  }

  next();
}
