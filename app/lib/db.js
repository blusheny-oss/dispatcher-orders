// Слой доступа к базе данных: node:sqlite, без внешних зависимостей.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

// Загружаем .env из корня проекта (зависимости для этого не ставим).
const ENV_PATH = path.join(__dirname, '..', '..', '.env');
if (fs.existsSync(ENV_PATH)) {
  for (const line of fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}

function dbFilePath() {
  const raw = process.env.DATABASE_URL || '';
  const p = raw.startsWith('file:') ? raw.slice(5) : raw;
  return p || path.join(__dirname, '..', '..', 'db', 'custom.db');
}

let db = null;

/** Открывает (и кэширует) соединение с SQLite. */
function getDb() {
  if (db) return db;
  const file = dbFilePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  return db;
}

/** Диагностика для /api/health: доступность БД и число пользовательских таблиц. */
function healthCheck() {
  const d = getDb();
  const probe = d.prepare('SELECT 1 AS ok').get();
  const tables = d
    .prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
    .get();
  return {
    db: probe && probe.ok === 1 ? 'ok' : 'error',
    tables: tables ? tables.n : 0,
    dbFile: path.basename(dbFilePath()),
  };
}

module.exports = { getDb, healthCheck, dbFilePath };
