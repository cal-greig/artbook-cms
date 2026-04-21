// src/lib/db.ts
// Exports a single shared Database instance.
// In development, Next.js hot-reloads modules frequently —
// the global trick prevents opening dozens of connections.

import Database from "better-sqlite3";
import path from "path";

const DB_PATH = process.env.DATABASE_PATH || "./data/artbook.db";

// Use a global to survive hot reloads in dev
declare global {
  // eslint-disable-next-line no-var
  var __db: Database.Database | undefined;
}

function createDb(): Database.Database {
  const db = new Database(path.resolve(DB_PATH));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  return db;
}

const db: Database.Database =
  process.env.NODE_ENV === "production"
    ? createDb()
    : (globalThis.__db ??= createDb());

export default db;
