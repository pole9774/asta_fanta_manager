import fs from 'node:fs';
import path from 'node:path';
import db, { DB_PATH } from './db.js';

const sql = fs.readFileSync(path.join(import.meta.dirname, 'createDB.sql'), 'utf-8');

db.exec(sql);
db.close();

console.log(`Database ricreato: ${DB_PATH}`);
