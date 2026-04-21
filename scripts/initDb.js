// scripts/initDb.js
// Run with: npm run db:init
// Creates the SQLite database and all tables from scratch.
// Safe to re-run — uses IF NOT EXISTS throughout.

const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

// Load env manually (Next.js doesn't process env in plain node scripts)
require("dotenv").config({ path: ".env" }) ||
  require("dotenv").config({ path: ".env.local" });

const dbPath = process.env.DATABASE_PATH || "./data/artbook.db";
const dbDir = path.dirname(dbPath);

// Ensure the data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
  console.log(`Created directory: ${dbDir}`);
}

const db = new Database(dbPath);

// Enable WAL mode — better performance for concurrent reads
db.pragma("journal_mode = WAL");
// Enforce foreign keys
db.pragma("foreign_keys = ON");

// ─── Schema ────────────────────────────────────────────────────────────────

db.exec(`
  -- Admin users
  -- Only one user is expected in practice, but the table supports more.
  CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    email       TEXT    NOT NULL UNIQUE,
    password_hash TEXT  NOT NULL,
    role        TEXT    NOT NULL DEFAULT 'admin',
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  -- Artwork pieces
  -- 'section' controls where they appear: 'gallery' or 'book'
  -- originalPath is never exposed to the public
  CREATE TABLE IF NOT EXISTS artworks (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    title             TEXT    NOT NULL,
    slug              TEXT    NOT NULL UNIQUE,
    description       TEXT,
    category          TEXT,
    section           TEXT    NOT NULL DEFAULT 'gallery'
                              CHECK(section IN ('gallery', 'book')),
    featured          INTEGER NOT NULL DEFAULT 0,   -- 0 = false, 1 = true
    published         INTEGER NOT NULL DEFAULT 0,   -- draft by default
    original_path     TEXT    NOT NULL,             -- private, never served
    thumbnail_path    TEXT,                         -- public/generated/...
    display_path      TEXT,                         -- public/generated/...
    watermark_enabled INTEGER NOT NULL DEFAULT 1,
    glazed            INTEGER NOT NULL DEFAULT 0,
    created_at        TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at        TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  -- Trigger to keep updated_at current
  CREATE TRIGGER IF NOT EXISTS artworks_updated_at
    AFTER UPDATE ON artworks
    BEGIN
      UPDATE artworks SET updated_at = datetime('now') WHERE id = NEW.id;
    END;

  -- Contact form submissions
  CREATE TABLE IF NOT EXISTS contact_submissions (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    NOT NULL,
    message    TEXT    NOT NULL,
    handled    INTEGER NOT NULL DEFAULT 0,
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

console.log("✅ Database initialised at:", path.resolve(dbPath));
db.close();
