import db from '../db/db.js';

export interface Acquisto {
  id: number;
  astaId: number;
  giocatoreId: number;
  fantallenatoreId: number;
  crediti: number;
  nome: string;
  squadra: string;
  ruolo: string;
  ruoloMantra: string;
}

export interface NuovoAcquisto {
  astaId: number;
  giocatoreId: number;
  fantallenatoreId: number;
  crediti: number;
}

export interface AcquistoRosa {
  id: number;
  crediti: number;
  ruolo: string;
}

const SELECT_ACQUISTO = `SELECT a.id, a.asta_id AS astaId, a.giocatore_id AS giocatoreId,
       a.fantallenatore_id AS fantallenatoreId, a.crediti,
       g.nome, g.squadra, g.ruolo, g.ruolo_mantra AS ruoloMantra
       FROM Acquistati a
       JOIN Giocatori g ON g.id = a.giocatore_id`;

export function getAcquistiByAsta(astaId: number): Acquisto[] {
  return db
    .prepare<[number], Acquisto>(
      `${SELECT_ACQUISTO}
       WHERE a.asta_id = ?
       ORDER BY a.id`,
    )
    .all(astaId);
}

export function getAcquistoById(id: number): Acquisto | undefined {
  return db
    .prepare<[number], Acquisto>(
      `${SELECT_ACQUISTO}
       WHERE a.id = ?`,
    )
    .get(id);
}

export function getAcquistiByFantallenatore(fantallenatoreId: number): AcquistoRosa[] {
  return db
    .prepare<[number], AcquistoRosa>(
      `SELECT a.id, a.crediti, g.ruolo
       FROM Acquistati a
       JOIN Giocatori g ON g.id = a.giocatore_id
       WHERE a.fantallenatore_id = ?`,
    )
    .all(fantallenatoreId);
}

export function existsAcquistoByNome(astaId: number, nome: string): boolean {
  const riga = db
    .prepare<[number, string], { trovato: number }>(
      `SELECT 1 AS trovato
       FROM Acquistati a
       JOIN Giocatori g ON g.id = a.giocatore_id
       WHERE a.asta_id = ? AND g.nome = ?`,
    )
    .get(astaId, nome);

  return riga !== undefined;
}

export function createAcquisto(a: NuovoAcquisto): number {
  const creato = db
    .prepare<[number, number, number, number], { id: number }>(
      `INSERT INTO Acquistati (asta_id, giocatore_id, fantallenatore_id, crediti)
       VALUES (?, ?, ?, ?)
       RETURNING id`,
    )
    .get(a.astaId, a.giocatoreId, a.fantallenatoreId, a.crediti);

  if (!creato) {
    throw new Error('INSERT in Acquistati non ha restituito la riga creata');
  }
  return creato.id;
}

export function updateAcquisto(id: number, fantallenatoreId: number, crediti: number): void {
  db.prepare<[number, number, number]>(
    `UPDATE Acquistati
     SET fantallenatore_id = ?, crediti = ?
     WHERE id = ?`,
  ).run(fantallenatoreId, crediti, id);
}

export function deleteAcquisto(id: number): void {
  db.prepare<[number]>('DELETE FROM Acquistati WHERE id = ?').run(id);
}
