import db from '../db/db.js';
import * as asteDao from '../dao/asteDao.js';
import type { Asta, ModificaAsta } from '../dao/asteDao.js';
import { countFantallenatoriByAsta } from '../dao/fantallenatoriDao.js';
import { HttpError } from '../utils/HttpError.js';

export function updateAsta(id: number, modifiche: ModificaAsta): Asta {
  return db.transaction(() => {
    const asta = asteDao.getAstaById(id);
    if (!asta) {
      throw new HttpError(404, 'Asta non trovata');
    }

    if (modifiche.nFantallenatori !== undefined) {
      const iscritti = countFantallenatoriByAsta(id);
      if (modifiche.nFantallenatori < iscritti) {
        throw new HttpError(
          409,
          `Ci sono già ${iscritti} fantallenatori in questa asta: il numero non può essere minore di ${iscritti}`,
        );
      }
    }

    const aggiornata = asteDao.updateAsta(id, {
      nome: modifiche.nome ?? asta.nome,
      nFantallenatori: modifiche.nFantallenatori ?? asta.nFantallenatori,
    });
    if (!aggiornata) {
      throw new Error(`UPDATE dell'asta ${id} non ha restituito la riga`);
    }
    return aggiornata;
  })();
}
