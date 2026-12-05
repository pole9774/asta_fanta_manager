import db from '../db/db.js';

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
