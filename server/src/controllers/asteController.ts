import type { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import * as asteDao from '../dao/asteDao.js';
import type { ModificaAsta, NuovaAsta } from '../dao/asteDao.js';
import * as asteService from '../services/asteService.js';
import { HttpError } from '../utils/HttpError.js';

export function getAllAste(_req: Request, res: Response) {
  res.json(asteDao.getAllAste());
}

export function getAsta(req: Request, res: Response) {
  const { id } = matchedData<{ id: number }>(req);
  const asta = asteDao.getAstaById(id);
  if (!asta) {
    throw new HttpError(404, 'Asta non trovata');
  }
  res.json(asta);
}

export function createAsta(req: Request, res: Response) {
  const dati = matchedData(req) as NuovaAsta;
  const asta = asteDao.createAsta(dati);
  res.status(201).json(asta);
}

export function updateAsta(req: Request, res: Response) {
  const { id, ...modifiche } = matchedData<{ id: number } & ModificaAsta>(req);
  const asta = asteService.updateAsta(id, modifiche);
  res.json(asta);
}

export function deleteAsta(req: Request, res: Response) {
  const { id } = matchedData<{ id: number }>(req);
  asteService.deleteAsta(id);
  res.status(204).end();
}
