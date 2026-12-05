import db from '../db/db.js';

export interface Fantallenatore {
  id: number;
  astaId: number;
  nome: string;
  maxCrediti: number;
  classicP: number;
  classicD: number;
  classicC: number;
  classicA: number;
  mantraPMin: number;
  mantraPMax: number;
  mantraMovMin: number;
  mantraMovMax: number;
}

export type DatiFantallenatore = Omit<Fantallenatore, 'id' | 'astaId'>;
export type NuovoFantallenatore = DatiFantallenatore & Pick<Fantallenatore, 'astaId'>;
export type ModificaFantallenatore = Partial<DatiFantallenatore>;

const COLONNE = `id, asta_id AS astaId, nome, max_crediti AS maxCrediti,
       classic_p AS classicP, classic_d AS classicD, classic_c AS classicC, classic_a AS classicA,
       mantra_p_min AS mantraPMin, mantra_p_max AS mantraPMax,
       mantra_mov_min AS mantraMovMin, mantra_mov_max AS mantraMovMax`;

// Solo i campi usati nelle query con parametri con nome: better-sqlite3 non accetta chiavi in più.
function parametriDati(d: DatiFantallenatore): DatiFantallenatore {
  return {
    nome: d.nome,
    maxCrediti: d.maxCrediti,
    classicP: d.classicP,
    classicD: d.classicD,
    classicC: d.classicC,
    classicA: d.classicA,
    mantraPMin: d.mantraPMin,
    mantraPMax: d.mantraPMax,
    mantraMovMin: d.mantraMovMin,
    mantraMovMax: d.mantraMovMax,
  };
}

export function countFantallenatoriByAsta(astaId: number): number {
  const riga = db
    .prepare<[number], { n: number }>(
      `SELECT COUNT(*) AS n
       FROM Fantallenatori
       WHERE asta_id = ?`,
    )
    .get(astaId);

  return riga?.n ?? 0;
}

export function getFantallenatoriByAsta(astaId: number): Fantallenatore[] {
  return db
    .prepare<[number], Fantallenatore>(
      `SELECT ${COLONNE}
       FROM Fantallenatori
       WHERE asta_id = ?
       ORDER BY id`,
    )
    .all(astaId);
}

export function getFantallenatoreById(id: number): Fantallenatore | undefined {
  return db
    .prepare<[number], Fantallenatore>(
      `SELECT ${COLONNE}
       FROM Fantallenatori
       WHERE id = ?`,
    )
    .get(id);
}

export function existsNomeInAsta(astaId: number, nome: string, escludiId = 0): boolean {
  const riga = db
    .prepare<[number, string, number], { trovato: number }>(
      `SELECT 1 AS trovato
       FROM Fantallenatori
       WHERE asta_id = ? AND nome = ? AND id <> ?`,
    )
    .get(astaId, nome, escludiId);

  return riga !== undefined;
}

export function createFantallenatore(f: NuovoFantallenatore): Fantallenatore {
  const creato = db
    .prepare<NuovoFantallenatore, Fantallenatore>(
      `INSERT INTO Fantallenatori (asta_id, nome, max_crediti, classic_p, classic_d, classic_c, classic_a,
                                   mantra_p_min, mantra_p_max, mantra_mov_min, mantra_mov_max)
       VALUES (@astaId, @nome, @maxCrediti, @classicP, @classicD, @classicC, @classicA,
               @mantraPMin, @mantraPMax, @mantraMovMin, @mantraMovMax)
       RETURNING ${COLONNE}`,
    )
    .get({ astaId: f.astaId, ...parametriDati(f) });

  if (!creato) {
    throw new Error('INSERT in Fantallenatori non ha restituito la riga creata');
  }
  return creato;
}

export function updateFantallenatore(id: number, dati: DatiFantallenatore): Fantallenatore | undefined {
  return db
    .prepare<DatiFantallenatore & { id: number }, Fantallenatore>(
      `UPDATE Fantallenatori
       SET nome = @nome, max_crediti = @maxCrediti,
           classic_p = @classicP, classic_d = @classicD, classic_c = @classicC, classic_a = @classicA,
           mantra_p_min = @mantraPMin, mantra_p_max = @mantraPMax,
           mantra_mov_min = @mantraMovMin, mantra_mov_max = @mantraMovMax
       WHERE id = @id
       RETURNING ${COLONNE}`,
    )
    .get({ id, ...parametriDati(dati) });
}

export function deleteFantallenatore(id: number): void {
  db.prepare<[number]>('DELETE FROM Fantallenatori WHERE id = ?').run(id);
}
