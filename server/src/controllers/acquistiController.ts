import type { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import * as acquistiDao from '../dao/acquistiDao.js';
import type { NuovoAcquisto } from '../dao/acquistiDao.js';
import { getAstaById } from '../dao/asteDao.js';
import * as acquistiService from '../services/acquistiService.js';
import { HttpError } from '../utils/HttpError.js';

export function getAcquistiAsta(req: Request, res: Response) {
  const { astaId } = matchedData<{ astaId: number }>(req);
  if (!getAstaById(astaId)) {
    throw new HttpError(404, 'Asta non trovata');
  }
  res.json(acquistiDao.getAcquistiByAsta(astaId));
}

export function createAcquisto(req: Request, res: Response) {
  const dati = matchedData<NuovoAcquisto>(req);
  res.status(201).json(acquistiService.createAcquisto(dati));
}

export function updateAcquisto(req: Request, res: Response) {
  const { id, ...modifiche } = matchedData<{ id: number; fantallenatoreId?: number; crediti?: number }>(req);
  res.json(acquistiService.updateAcquisto(id, modifiche));
}

export function deleteAcquisto(req: Request, res: Response) {
  const { id } = matchedData<{ id: number }>(req);
  acquistiService.deleteAcquisto(id);
  res.status(204).end();
}
