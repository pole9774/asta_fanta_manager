import type { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import * as asteDao from '../dao/asteDao.js';
import * as giocatoriDao from '../dao/giocatoriDao.js';
import type { ModificaGiocatore } from '../dao/giocatoriDao.js';
import * as giocatoriService from '../services/giocatoriService.js';
import type { DatiNuovoGiocatore, GiocatoreDaImportare, NotaDaImportare } from '../services/giocatoriService.js';
import { HttpError } from '../utils/HttpError.js';

function verificaAsta(astaId: number) {
  if (!asteDao.getAstaById(astaId)) {
    throw new HttpError(404, 'Asta non trovata');
  }
}

export function getGiocatoriAsta(req: Request, res: Response) {
  const { astaId, ruolo } = matchedData<{ astaId: number; ruolo: string }>(req);
  verificaAsta(astaId);
  res.json(giocatoriDao.getGiocatoriByAstaERuolo(astaId, ruolo));
}

export function createGiocatore(req: Request, res: Response) {
  const dati = matchedData<DatiNuovoGiocatore>(req);
  res.status(201).json(giocatoriService.createGiocatore(dati));
}

export function updateIndexRuolo(req: Request, res: Response) {
  const { id, indexRuolo } = matchedData<{ id: number; indexRuolo: number }>(req);
  res.json(giocatoriService.spostaGiocatore(id, indexRuolo));
}

export function updateClassificato(req: Request, res: Response) {
  const { id, classificato } = matchedData<{ id: number; classificato: boolean }>(req);
  res.json(giocatoriService.setClassificato(id, classificato));
}

export function updateGiocatore(req: Request, res: Response) {
  const { id, ...modifiche } = matchedData<{ id: number } & ModificaGiocatore>(req);
  res.json(giocatoriService.updateGiocatore(id, modifiche));
}

export function deleteGiocatore(req: Request, res: Response) {
  const { id } = matchedData<{ id: number }>(req);
  giocatoriService.deleteGiocatore(id);
  res.status(204).end();
}

export function importaGiocatori(req: Request, res: Response) {
  const { astaId, giocatori } = matchedData<{ astaId: number; giocatori: GiocatoreDaImportare[] }>(req);
  res.json(giocatoriService.importaGiocatori(astaId, giocatori));
}

export function importaNote(req: Request, res: Response) {
  const { astaId, note } = matchedData<{ astaId: number; note: NotaDaImportare[] }>(req);
  res.json(giocatoriService.importaNote(astaId, note));
}
