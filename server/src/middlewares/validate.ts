import type { NextFunction, Request, Response } from 'express';
import { validationResult } from 'express-validator';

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
