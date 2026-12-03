import type { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import * as asteDao from '../dao/asteDao.js';
import type { NuovaAsta } from '../dao/asteDao.js';

export function getAllAste(_req: Request, res: Response) {
  res.json(asteDao.getAllAste());
}

export function createAsta(req: Request, res: Response) {
  const dati = matchedData(req) as NuovaAsta;
  const asta = asteDao.createAsta(dati);
  res.status(201).json(asta);
}
