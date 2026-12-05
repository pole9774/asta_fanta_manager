import db from '../db/db.js';
import * as giocatoriDao from '../dao/giocatoriDao.js';
import type { Giocatore } from '../dao/giocatoriDao.js';
import { existsAcquistoByNome } from '../dao/acquistiDao.js';
import { HttpError } from '../utils/HttpError.js';

function leggiGiocatore(id: number): Giocatore {
  const giocatore = giocatoriDao.getGiocatoreById(id);
  if (!giocatore) {
    throw new HttpError(404, 'Giocatore non trovato');
  }
  return giocatore;
}

export function spostaGiocatore(id: number, nuovoIndex: number): Giocatore[] {
  return db.transaction(() => {
    const { astaId, ruolo, indexRuolo: vecchioIndex } = leggiGiocatore(id);
    if (vecchioIndex === null) {
      throw new HttpError(409, 'Il giocatore non è classificato');
    }

    const n = giocatoriDao.countClassificatiByAstaERuolo(astaId, ruolo);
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

export function setClassificato(id: number, classificato: boolean): Giocatore[] {
  return db.transaction(() => {
    const { astaId, ruolo, indexRuolo } = leggiGiocatore(id);
    const n = giocatoriDao.countClassificatiByAstaERuolo(astaId, ruolo);

    if (classificato && indexRuolo === null) {
      giocatoriDao.updateIndexRuolo(id, n + 1);
    } else if (!classificato && indexRuolo !== null) {
      giocatoriDao.shiftIndexRuolo(astaId, ruolo, indexRuolo + 1, n, -1);
      giocatoriDao.updateIndexRuolo(id, null);
    }

    return giocatoriDao.getGiocatoriByAstaERuolo(astaId, ruolo);
  })();
}

export function deleteGiocatore(id: number): void {
  db.transaction(() => {
    const { astaId, nome, ruolo, indexRuolo } = leggiGiocatore(id);
    if (existsAcquistoByNome(astaId, nome)) {
      throw new HttpError(409, `Il giocatore ${nome} è acquistato: annulla prima l'acquisto`);
    }

    if (indexRuolo !== null) {
      const n = giocatoriDao.countClassificatiByAstaERuolo(astaId, ruolo);
      giocatoriDao.shiftIndexRuolo(astaId, ruolo, indexRuolo + 1, n, -1);
    }
    giocatoriDao.deleteGiocatore(id);
  })();
}
