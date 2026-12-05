import type { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import { getAstaById } from '../dao/asteDao.js';
import * as fantallenatoriDao from '../dao/fantallenatoriDao.js';
import type { ModificaFantallenatore, NuovoFantallenatore } from '../dao/fantallenatoriDao.js';
import * as fantallenatoriService from '../services/fantallenatoriService.js';
import { HttpError } from '../utils/HttpError.js';

export function getFantallenatoriAsta(req: Request, res: Response) {
  const { astaId } = matchedData<{ astaId: number }>(req);
  if (!getAstaById(astaId)) {
    throw new HttpError(404, 'Asta non trovata');
  }
  res.json(fantallenatoriDao.getFantallenatoriByAsta(astaId));
}

export function createFantallenatore(req: Request, res: Response) {
  const dati = matchedData<NuovoFantallenatore>(req);
  res.status(201).json(fantallenatoriService.createFantallenatore(dati));
}

export function updateFantallenatore(req: Request, res: Response) {
  const { id, ...modifiche } = matchedData<{ id: number } & ModificaFantallenatore>(req);
  res.json(fantallenatoriService.updateFantallenatore(id, modifiche));
}

export function deleteFantallenatore(req: Request, res: Response) {
  const { id } = matchedData<{ id: number }>(req);
  fantallenatoriService.deleteFantallenatore(id);
  res.status(204).end();
}
