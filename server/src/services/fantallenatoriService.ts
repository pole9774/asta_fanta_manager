import db from '../db/db.js';
import { getAcquistiByFantallenatore } from '../dao/acquistiDao.js';
import { getAstaById } from '../dao/asteDao.js';
import * as fantallenatoriDao from '../dao/fantallenatoriDao.js';
import type {
  DatiFantallenatore,
  Fantallenatore,
  ModificaFantallenatore,
  NuovoFantallenatore,
} from '../dao/fantallenatoriDao.js';
import { HttpError } from '../utils/HttpError.js';
import { verificaRosa } from './acquistiService.js';

function verificaMinMax(dati: DatiFantallenatore) {
  if (dati.mantraPMin > dati.mantraPMax) {
    throw new HttpError(400, 'Il minimo di portieri mantra non può superare il massimo');
  }
  if (dati.mantraMovMin > dati.mantraMovMax) {
    throw new HttpError(400, 'Il minimo di giocatori di movimento mantra non può superare il massimo');
  }
}

function verificaNomeLibero(astaId: number, nome: string, escludiId?: number) {
  if (fantallenatoriDao.existsNomeInAsta(astaId, nome, escludiId)) {
    throw new HttpError(409, 'Esiste già un fantallenatore con questo nome in questa asta');
  }
}

export function createFantallenatore(dati: NuovoFantallenatore): Fantallenatore {
  return db.transaction(() => {
    const asta = getAstaById(dati.astaId);
    if (!asta) {
      throw new HttpError(404, 'Asta non trovata');
    }

    const iscritti = fantallenatoriDao.countFantallenatoriByAsta(dati.astaId);
    if (iscritti >= asta.nFantallenatori) {
      throw new HttpError(
        409,
        `L'asta ha già ${iscritti} fantallenatori su ${asta.nFantallenatori} previsti`,
      );
    }

    verificaNomeLibero(dati.astaId, dati.nome);
    verificaMinMax(dati);
    return fantallenatoriDao.createFantallenatore(dati);
  })();
}

export function updateFantallenatore(id: number, modifiche: ModificaFantallenatore): Fantallenatore {
  return db.transaction(() => {
    const attuale = fantallenatoriDao.getFantallenatoreById(id);
    if (!attuale) {
      throw new HttpError(404, 'Fantallenatore non trovato');
    }

    const dati: DatiFantallenatore = { ...attuale, ...modifiche };
    if (dati.nome !== attuale.nome) {
      verificaNomeLibero(attuale.astaId, dati.nome, id);
    }
    verificaMinMax(dati);

    const asta = getAstaById(attuale.astaId);
    if (!asta) {
      throw new Error(`L'asta ${attuale.astaId} del fantallenatore ${id} non esiste`);
    }
    verificaRosa(asta.tipo, dati, getAcquistiByFantallenatore(id));

    const aggiornato = fantallenatoriDao.updateFantallenatore(id, dati);
    if (!aggiornato) {
      throw new Error(`UPDATE del fantallenatore ${id} non ha restituito la riga`);
    }
    return aggiornato;
  })();
}

export function deleteFantallenatore(id: number): void {
  db.transaction(() => {
    if (!fantallenatoriDao.getFantallenatoreById(id)) {
      throw new HttpError(404, 'Fantallenatore non trovato');
    }

    const acquistati = getAcquistiByFantallenatore(id).length;
    if (acquistati > 0) {
      throw new HttpError(
        409,
        `Il fantallenatore ha ${acquistati} ${acquistati === 1 ? 'giocatore acquistato' : 'giocatori acquistati'}: annulla prima gli acquisti`,
      );
    }

    fantallenatoriDao.deleteFantallenatore(id);
  })();
}
