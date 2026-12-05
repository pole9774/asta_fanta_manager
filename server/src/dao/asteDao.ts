import db from '../db/db.js';

export type TipoAsta = 'classic' | 'mantra';

export interface Asta {
  id: number;
  nome: string;
  tipo: TipoAsta;
  nFantallenatori: number;
}

export type NuovaAsta = Omit<Asta, 'id'>;

export type DatiModificabiliAsta = Pick<Asta, 'nome' | 'nFantallenatori'>;
export type ModificaAsta = Partial<DatiModificabiliAsta>;

export function getAllAste(): Asta[] {
  return db
    .prepare<[], Asta>(
      `SELECT id, nome, tipo, n_fantallenatori AS nFantallenatori
       FROM Aste
       ORDER BY id`,
    )
    .all();
}

export function getAstaById(id: number): Asta | undefined {
  return db
    .prepare<[number], Asta>(
      `SELECT id, nome, tipo, n_fantallenatori AS nFantallenatori
       FROM Aste
       WHERE id = ?`,
    )
    .get(id);
}

export function createAsta(asta: NuovaAsta): Asta {
  const creata = db
    .prepare<[string, TipoAsta, number], Asta>(
      `INSERT INTO Aste (nome, tipo, n_fantallenatori)
       VALUES (?, ?, ?)
       RETURNING id, nome, tipo, n_fantallenatori AS nFantallenatori`,
    )
    .get(asta.nome, asta.tipo, asta.nFantallenatori);

  if (!creata) {
    throw new Error('INSERT in Aste non ha restituito la riga creata');
  }
  return creata;
}

export function updateAsta(id: number, dati: DatiModificabiliAsta): Asta | undefined {
  return db
    .prepare<[string, number, number], Asta>(
      `UPDATE Aste
       SET nome = ?, n_fantallenatori = ?
       WHERE id = ?
       RETURNING id, nome, tipo, n_fantallenatori AS nFantallenatori`,
    )
    .get(dati.nome, dati.nFantallenatori, id);
}

export function deleteAsta(id: number): void {
  db.prepare<[number]>('DELETE FROM Aste WHERE id = ?').run(id);
}
