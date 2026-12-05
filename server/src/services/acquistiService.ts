import db from '../db/db.js';
import * as acquistiDao from '../dao/acquistiDao.js';
import type { Acquisto } from '../dao/acquistiDao.js';
import { getAstaById } from '../dao/asteDao.js';
import type { Asta, TipoAsta } from '../dao/asteDao.js';
import { getFantallenatoreById } from '../dao/fantallenatoriDao.js';
import type { DatiFantallenatore, Fantallenatore } from '../dao/fantallenatoriDao.js';
import { getGiocatoreById, setAcquistatoByNome } from '../dao/giocatoriDao.js';
import { HttpError } from '../utils/HttpError.js';

interface GiocatoreRosa {
  ruolo: string;
  crediti: number;
}

const RUOLI_CLASSIC = ['P', 'D', 'C', 'A'] as const;
type RuoloClassic = (typeof RUOLI_CLASSIC)[number];

const isRuoloClassic = (ruolo: string): ruolo is RuoloClassic =>
  (RUOLI_CLASSIC as readonly string[]).includes(ruolo);

function postiDaRiempire(tipo: TipoAsta, limiti: DatiFantallenatore, rosa: GiocatoreRosa[]): number {
  if (tipo === 'classic') {
    const conteggio: Record<RuoloClassic, number> = { P: 0, D: 0, C: 0, A: 0 };
    for (const { ruolo } of rosa) {
      const r = ruolo.toUpperCase();
      if (!isRuoloClassic(r)) {
        throw new HttpError(409, `Il ruolo "${ruolo}" non è riconosciuto: in un'asta classic i ruoli sono P, D, C, A`);
      }
      conteggio[r]++;
    }
    const posti: Record<RuoloClassic, number> = {
      P: limiti.classicP,
      D: limiti.classicD,
      C: limiti.classicC,
      A: limiti.classicA,
    };
    let liberi = 0;
    for (const r of RUOLI_CLASSIC) {
      if (conteggio[r] > posti[r]) {
        throw new HttpError(409, `Troppi giocatori nel ruolo ${r}: ${conteggio[r]} su ${posti[r]} posti`);
      }
      liberi += posti[r] - conteggio[r];
    }
    return liberi;
  }

  const portieri = rosa.filter((g) => g.ruolo.toUpperCase() === 'P').length;
  const movimento = rosa.length - portieri;
  if (portieri > limiti.mantraPMax) {
    throw new HttpError(409, `Troppi portieri: ${portieri} su un massimo di ${limiti.mantraPMax}`);
  }
  if (movimento > limiti.mantraMovMax) {
    throw new HttpError(409, `Troppi giocatori di movimento: ${movimento} su un massimo di ${limiti.mantraMovMax}`);
  }
  return Math.max(0, limiti.mantraPMin - portieri) + Math.max(0, limiti.mantraMovMin - movimento);
}

export function verificaRosa(
  tipo: TipoAsta,
  limiti: DatiFantallenatore,
  esistenti: GiocatoreRosa[],
  nuovo?: GiocatoreRosa,
): void {
  const rosa = nuovo ? [...esistenti, nuovo] : esistenti;
  const posti = postiDaRiempire(tipo, limiti, rosa);
  const spesi = rosa.reduce((totale, g) => totale + g.crediti, 0);

  if (spesi + posti <= limiti.maxCrediti) {
    return;
  }
  if (nuovo) {
    const massimo = limiti.maxCrediti - (spesi - nuovo.crediti) - posti;
    throw new HttpError(
      409,
      massimo > 0
        ? `Crediti insufficienti: per questo giocatore si possono spendere al massimo ${massimo} ${massimo === 1 ? 'credito' : 'crediti'}`
        : 'Crediti insufficienti: il fantallenatore non ha crediti da spendere per questo giocatore',
    );
  }
  throw new HttpError(
    409,
    `Crediti insufficienti: servono ${spesi} crediti già spesi più ${posti} di riserva per i posti da riempire, ` +
      `ma il massimo è ${limiti.maxCrediti}`,
  );
}

function leggiAsta(astaId: number): Asta {
  const asta = getAstaById(astaId);
  if (!asta) {
    throw new HttpError(404, 'Asta non trovata');
  }
  return asta;
}

function leggiFantallenatoreInAsta(fantallenatoreId: number, astaId: number): Fantallenatore {
  const fantallenatore = getFantallenatoreById(fantallenatoreId);
  if (!fantallenatore || fantallenatore.astaId !== astaId) {
    throw new HttpError(404, 'Fantallenatore non trovato in questa asta');
  }
  return fantallenatore;
}

function leggiAcquisto(id: number): Acquisto {
  const acquisto = acquistiDao.getAcquistoById(id);
  if (!acquisto) {
    throw new HttpError(404, 'Acquisto non trovato');
  }
  return acquisto;
}

export function createAcquisto(dati: acquistiDao.NuovoAcquisto): Acquisto {
  return db.transaction(() => {
    const asta = leggiAsta(dati.astaId);

    const giocatore = getGiocatoreById(dati.giocatoreId);
    if (!giocatore || giocatore.astaId !== asta.id) {
      throw new HttpError(404, 'Giocatore non trovato in questa asta');
    }
    const fantallenatore = leggiFantallenatoreInAsta(dati.fantallenatoreId, asta.id);

    if (acquistiDao.existsAcquistoByNome(asta.id, giocatore.nome)) {
      throw new HttpError(409, `Il giocatore ${giocatore.nome} è già stato acquistato`);
    }

    verificaRosa(asta.tipo, fantallenatore, acquistiDao.getAcquistiByFantallenatore(fantallenatore.id), {
      ruolo: giocatore.ruolo,
      crediti: dati.crediti,
    });

    const id = acquistiDao.createAcquisto(dati);
    setAcquistatoByNome(asta.id, giocatore.nome, 1);
    return leggiAcquisto(id);
  })();
}

export function updateAcquisto(
  id: number,
  modifiche: { fantallenatoreId?: number; crediti?: number },
): Acquisto {
  return db.transaction(() => {
    const acquisto = leggiAcquisto(id);
    const asta = leggiAsta(acquisto.astaId);

    const fantallenatoreId = modifiche.fantallenatoreId ?? acquisto.fantallenatoreId;
    const crediti = modifiche.crediti ?? acquisto.crediti;
    const fantallenatore = leggiFantallenatoreInAsta(fantallenatoreId, asta.id);

    const altri = acquistiDao.getAcquistiByFantallenatore(fantallenatoreId).filter((a) => a.id !== id);
    verificaRosa(asta.tipo, fantallenatore, altri, { ruolo: acquisto.ruolo, crediti });

    acquistiDao.updateAcquisto(id, fantallenatoreId, crediti);
    return leggiAcquisto(id);
  })();
}

export function deleteAcquisto(id: number): void {
  db.transaction(() => {
    const acquisto = leggiAcquisto(id);
    acquistiDao.deleteAcquisto(id);
    setAcquistatoByNome(acquisto.astaId, acquisto.nome, 0);
  })();
}
