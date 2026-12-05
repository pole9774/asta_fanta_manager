import type { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import * as asteDao from '../dao/asteDao.js';
import * as giocatoriDao from '../dao/giocatoriDao.js';
import type { NuovoGiocatore } from '../dao/giocatoriDao.js';
import * as giocatoriService from '../services/giocatoriService.js';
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
  const dati = matchedData<NuovoGiocatore>(req);
  verificaAsta(dati.astaId);
  res.status(201).json(giocatoriDao.createGiocatore(dati));
}

export function updateIndexRuolo(req: Request, res: Response) {
  const { id, indexRuolo } = matchedData<{ id: number; indexRuolo: number }>(req);
  res.json(giocatoriService.spostaGiocatore(id, indexRuolo));
}

export function updateClassificato(req: Request, res: Response) {
  const { id, classificato } = matchedData<{ id: number; classificato: boolean }>(req);
  res.json(giocatoriService.setClassificato(id, classificato));
}

export function updateNote(req: Request, res: Response) {
  const { id, note } = matchedData<{ id: number; note: string }>(req);
  const giocatore = giocatoriDao.updateNote(id, note);
  if (!giocatore) {
    throw new HttpError(404, 'Giocatore non trovato');
  }
  res.json(giocatore);
}

export function updateSquadra(req: Request, res: Response) {
  const { id, squadra } = matchedData<{ id: number; squadra: string }>(req);
  const giocatore = giocatoriDao.updateSquadra(id, squadra);
  if (!giocatore) {
    throw new HttpError(404, 'Giocatore non trovato');
  }
  res.json(giocatore);
}

export function deleteGiocatore(req: Request, res: Response) {
  const { id } = matchedData<{ id: number }>(req);
  giocatoriService.deleteGiocatore(id);
  res.status(204).end();
}
