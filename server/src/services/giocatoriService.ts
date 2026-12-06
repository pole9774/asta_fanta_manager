import db from '../db/db.js';
import * as giocatoriDao from '../dao/giocatoriDao.js';
import type { Giocatore, ModificaGiocatore } from '../dao/giocatoriDao.js';
import { existsAcquistoByNome } from '../dao/acquistiDao.js';
import { getAstaById } from '../dao/asteDao.js';
import type { Asta } from '../dao/asteDao.js';
import { HttpError } from '../utils/HttpError.js';
import { isRuoloClassic, normalizzaRuoliMantra, RUOLI_CLASSIC } from '../utils/ruoli.js';

export interface DatiNuovoGiocatore {
  astaId: number;
  nome: string;
  squadra: string;
  note: string;
  ruolo?: string;
  ruoloMantra?: string;
}

function leggiGiocatore(id: number): Giocatore {
  const giocatore = giocatoriDao.getGiocatoreById(id);
  if (!giocatore) {
    throw new HttpError(404, 'Giocatore non trovato');
  }
  return giocatore;
}

export interface GiocatoreDaImportare {
  nome: string;
  squadra: string;
  ruolo: string;
  ruoloMantra: string;
}

export interface EsitoImportazioneGiocatori {
  importati: number;
  giaPresenti: number;
  scartati: { nome: string; motivo: string }[];
}

export interface NotaDaImportare {
  nome: string;
  note: string;
}

export interface EsitoImportazioneNote {
  aggiornati: number;
  giaConNote: number;
  nonTrovati: number;
}

function leggiAsta(astaId: number): Asta {
  const asta = getAstaById(astaId);
  if (!asta) {
    throw new HttpError(404, 'Asta non trovata');
  }
  return asta;
}

function creaRighe(asta: Asta, dati: Omit<DatiNuovoGiocatore, 'astaId'>): Giocatore[] {
  const { nome, squadra, note } = dati;
  const astaId = asta.id;
  if (asta.tipo === 'classic') {
    const ruolo = dati.ruolo?.toUpperCase();
    if (ruolo === undefined || !isRuoloClassic(ruolo)) {
      throw new HttpError(400, `Il ruolo deve essere uno tra ${RUOLI_CLASSIC.join(', ')}`);
    }
    return [giocatoriDao.createGiocatore({ astaId, nome, squadra, note, ruolo, ruoloMantra: '' })];
  }

  if (dati.ruoloMantra === undefined) {
    throw new HttpError(400, 'Il ruolo mantra è obbligatorio');
  }
  const ruoli = normalizzaRuoliMantra(dati.ruoloMantra);
  const ruoloMantra = ruoli.join('/');
  return ruoli.map((ruolo) => giocatoriDao.createGiocatore({ astaId, nome, squadra, note, ruolo, ruoloMantra }));
}

export function createGiocatore(dati: DatiNuovoGiocatore): Giocatore[] {
  return db.transaction(() => {
    const asta = leggiAsta(dati.astaId);
    if (giocatoriDao.existsGiocatoreByNome(asta.id, dati.nome)) {
      throw new HttpError(409, `Esiste già un giocatore di nome ${dati.nome} in questa asta`);
    }
    if (asta.tipo === 'classic' && dati.ruoloMantra !== undefined) {
      throw new HttpError(400, "In un'asta classic il ruolo mantra non va indicato");
    }
    if (asta.tipo === 'mantra' && dati.ruolo !== undefined) {
      throw new HttpError(400, "In un'asta mantra si indica solo il ruolo mantra (es. Dc/Dd)");
    }
    return creaRighe(asta, dati);
  })();
}

export function importaGiocatori(astaId: number, lista: GiocatoreDaImportare[]): EsitoImportazioneGiocatori {
  return db.transaction(() => {
    const asta = leggiAsta(astaId);
    const esito: EsitoImportazioneGiocatori = { importati: 0, giaPresenti: 0, scartati: [] };

    for (const g of lista) {
      if (giocatoriDao.existsGiocatoreByNome(astaId, g.nome)) {
        esito.giaPresenti++;
        continue;
      }
      try {
        creaRighe(asta, { nome: g.nome, squadra: g.squadra, note: '', ruolo: g.ruolo, ruoloMantra: g.ruoloMantra });
        esito.importati++;
      } catch (e) {
        if (!(e instanceof HttpError)) throw e;
        esito.scartati.push({ nome: g.nome, motivo: e.message });
      }
    }
    return esito;
  })();
}

export function importaNote(astaId: number, lista: NotaDaImportare[]): EsitoImportazioneNote {
  return db.transaction(() => {
    leggiAsta(astaId);
    const esito: EsitoImportazioneNote = { aggiornati: 0, giaConNote: 0, nonTrovati: 0 };

    for (const { nome, note } of lista) {
      const righe = giocatoriDao.getGiocatoriByNome(astaId, nome);
      if (righe.length === 0) {
        esito.nonTrovati++;
      } else if (righe.some((r) => r.note !== '')) {
        esito.giaConNote++;
      } else {
        giocatoriDao.updateGiocatoriByNome(astaId, nome, { note });
        esito.aggiornati++;
      }
    }
    return esito;
  })();
}

export function updateGiocatore(id: number, modifiche: ModificaGiocatore): Giocatore {
  return db.transaction(() => {
    const { astaId, nome } = leggiGiocatore(id);
    giocatoriDao.updateGiocatoriByNome(astaId, nome, modifiche);
    return leggiGiocatore(id);
  })();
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
    const { astaId, nome } = leggiGiocatore(id);
    if (existsAcquistoByNome(astaId, nome)) {
      throw new HttpError(409, `Il giocatore ${nome} è acquistato: annulla prima l'acquisto`);
    }

    for (const { id: idRiga } of giocatoriDao.getGiocatoriByNome(astaId, nome)) {
      const { ruolo, indexRuolo } = leggiGiocatore(idRiga);
      if (indexRuolo !== null) {
        const n = giocatoriDao.countClassificatiByAstaERuolo(astaId, ruolo);
        giocatoriDao.shiftIndexRuolo(astaId, ruolo, indexRuolo + 1, n, -1);
      }
      giocatoriDao.deleteGiocatore(idRiga);
    }
  })();
}
