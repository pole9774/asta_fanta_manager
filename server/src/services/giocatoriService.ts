import db from '../db/db.js';
import * as giocatoriDao from '../dao/giocatoriDao.js';
import type { Giocatore } from '../dao/giocatoriDao.js';
import { HttpError } from '../utils/HttpError.js';

export function spostaGiocatore(id: number, nuovoIndex: number): Giocatore[] {
  return db.transaction(() => {
    const giocatore = giocatoriDao.getGiocatoreById(id);
    if (!giocatore) {
      throw new HttpError(404, 'Giocatore non trovato');
    }

    const { astaId, ruolo, indexRuolo: vecchioIndex } = giocatore;
    if (vecchioIndex === null) {
      throw new Error(`Il giocatore ${id} non ha un index_ruolo`);
    }

    const n = giocatoriDao.countGiocatoriByAstaERuolo(astaId, ruolo);
    if (nuovoIndex > n) {
      throw new HttpError(400, `La posizione deve essere compresa tra 1 e ${n}`);
    }

    if (nuovoIndex !== vecchioIndex) {
      if (nuovoIndex < vecchioIndex) {
        giocatoriDao.shiftIndexRuolo(astaId, ruolo, nuovoIndex, vecchioIndex - 1, +1);
      } else {
        giocatoriDao.shiftIndexRuolo(astaId, ruolo, vecchioIndex + 1, nuovoIndex, -1);
      }
      giocatoriDao.updateIndexRuolo(id, nuovoIndex);
    }

    return giocatoriDao.getGiocatoriByAstaERuolo(astaId, ruolo);
  })();
}
