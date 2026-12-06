import db from '../db/db.js';

export interface Giocatore {
  id: number;
  astaId: number;
  nome: string;
  squadra: string;
  ruolo: string;
  indexRuolo: number | null;
  ruoloMantra: string;
  note: string;
  acquistato: 0 | 1;
}

// Una riga da inserire (nel mantra un giocatore ne ha una per ruolo).
export type NuovoGiocatore = Pick<Giocatore, 'astaId' | 'nome' | 'squadra' | 'ruolo' | 'ruoloMantra' | 'note'>;

export type ModificaGiocatore = Partial<Pick<Giocatore, 'squadra' | 'note'>>;

const COLONNE = `id, asta_id AS astaId, nome, squadra, ruolo, index_ruolo AS indexRuolo,
       ruolo_mantra AS ruoloMantra, note, acquistato`;

export function getGiocatoriByAstaERuolo(astaId: number, ruolo: string): Giocatore[] {
  return db
    .prepare<[number, string], Giocatore>(
      `SELECT ${COLONNE}
       FROM Giocatori
       WHERE asta_id = ? AND ruolo = ?`,
    )
    .all(astaId, ruolo);
}

export function getGiocatoreById(id: number): Giocatore | undefined {
  return db
    .prepare<[number], Giocatore>(
      `SELECT ${COLONNE}
       FROM Giocatori
       WHERE id = ?`,
    )
    .get(id);
}

export function getGiocatoriByNome(astaId: number, nome: string): Giocatore[] {
  return db
    .prepare<[number, string], Giocatore>(
      `SELECT ${COLONNE}
       FROM Giocatori
       WHERE asta_id = ? AND nome = ?`,
    )
    .all(astaId, nome);
}

export function existsGiocatoreByNome(astaId: number, nome: string): boolean {
  const riga = db
    .prepare<[number, string], { trovato: number }>(
      `SELECT 1 AS trovato
       FROM Giocatori
       WHERE asta_id = ? AND nome = ?`,
    )
    .get(astaId, nome);

  return riga !== undefined;
}

export function countClassificatiByAstaERuolo(astaId: number, ruolo: string): number {
  const riga = db
    .prepare<[number, string], { n: number }>(
      `SELECT COUNT(*) AS n
       FROM Giocatori
       WHERE asta_id = ? AND ruolo = ? AND index_ruolo IS NOT NULL`,
    )
    .get(astaId, ruolo);

  return riga?.n ?? 0;
}

export function createGiocatore(g: NuovoGiocatore): Giocatore {
  const creato = db
    .prepare<[number, string, string, string, string, string], Giocatore>(
      `INSERT INTO Giocatori (asta_id, nome, squadra, ruolo, ruolo_mantra, note)
       VALUES (?, ?, ?, ?, ?, ?)
       RETURNING ${COLONNE}`,
    )
    .get(g.astaId, g.nome, g.squadra, g.ruolo, g.ruoloMantra, g.note);

  if (!creato) {
    throw new Error('INSERT in Giocatori non ha restituito la riga creata');
  }
  return creato;
}

export function shiftIndexRuolo(astaId: number, ruolo: string, da: number, a: number, delta: number): void {
  db.prepare<[number, number, string, number, number]>(
    `UPDATE Giocatori
     SET index_ruolo = index_ruolo + ?
     WHERE asta_id = ? AND ruolo = ? AND index_ruolo BETWEEN ? AND ?`,
  ).run(delta, astaId, ruolo, da, a);
}

export function updateIndexRuolo(id: number, indexRuolo: number | null): Giocatore | undefined {
  return db
    .prepare<[number | null, number], Giocatore>(
      `UPDATE Giocatori
       SET index_ruolo = ?
       WHERE id = ?
       RETURNING ${COLONNE}`,
    )
    .get(indexRuolo, id);
}

// Aggiorna tutte le righe del giocatore (nel mantra una per ruolo); i campi assenti restano invariati.
export function updateGiocatoriByNome(astaId: number, nome: string, modifiche: ModificaGiocatore): void {
  db.prepare<[{ astaId: number; nome: string; squadra: string | null; note: string | null }]>(
    `UPDATE Giocatori
     SET squadra = COALESCE(@squadra, squadra), note = COALESCE(@note, note)
     WHERE asta_id = @astaId AND nome = @nome`,
  ).run({ astaId, nome, squadra: modifiche.squadra ?? null, note: modifiche.note ?? null });
}

export function setAcquistatoByNome(astaId: number, nome: string, valore: 0 | 1): void {
  db.prepare<[number, number, string]>(
    `UPDATE Giocatori
     SET acquistato = ?
     WHERE asta_id = ? AND nome = ?`,
  ).run(valore, astaId, nome);
}

export function countGiocatoriByAsta(astaId: number): number {
  const riga = db
    .prepare<[number], { n: number }>(
      `SELECT COUNT(*) AS n
       FROM Giocatori
       WHERE asta_id = ?`,
    )
    .get(astaId);

  return riga?.n ?? 0;
}

export function deleteGiocatore(id: number): void {
  db.prepare<[number]>('DELETE FROM Giocatori WHERE id = ?').run(id);
}
