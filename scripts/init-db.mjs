import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const schemaPath = path.join(rootDir, 'database', 'schema.sql');
const dbPath = path.join(rootDir, 'database', 'world-decoded.db');

const schemaSql = fs.readFileSync(schemaPath, 'utf8');
const db = new DatabaseSync(dbPath);
db.exec(schemaSql);

const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
  .all()
  .map((row) => row.name);

db.close();

console.log(JSON.stringify({ ok: true, dbPath, tables }, null, 2));
