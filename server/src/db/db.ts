import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

export const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.resolve(import.meta.dirname, '../../data/asta.db');

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);

db.pragma('foreign_keys = ON');

export default db;
