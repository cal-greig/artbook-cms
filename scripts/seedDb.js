// scripts/seedDb.js
// Run with: npm run db:seed
// Creates the admin user from .env credentials.
// Safe to re-run — skips if the email already exists.

const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");

require("dotenv").config({ path: ".env" }) ||
  require("dotenv").config({ path: ".env.local" });

const dbPath = process.env.DATABASE_PATH || "./data/artbook.db";
const resolvedDbPath = path.resolve(dbPath);
const db = new Database(resolvedDbPath);

db.pragma("foreign_keys = ON");

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!email || !password) {
  console.error(
    "❌ ADMIN_EMAIL and ADMIN_PASSWORD must be set in your .env file."
  );
  db.close();
  process.exit(1);
}

// Check if already exists
const existing = db
  .prepare("SELECT id FROM users WHERE email = ?")
  .get(email);

if (existing) {
  console.log(`ℹ️  Admin user already exists for ${email} — skipping.`);
  db.close();
  process.exit(0);
}

// Hash the password with bcrypt (12 rounds is a good balance of security/speed)
const hash = bcrypt.hashSync(password, 12);

db.prepare(
  "INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'admin')"
).run(email, hash);

console.log(`✅ Admin user created for: ${email}`);
console.log("⚠️  Remember to change your password after first login.");

db.close();