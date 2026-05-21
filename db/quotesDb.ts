import * as SQLite from "expo-sqlite";
import type { Quote } from "../app/components/types";

// ─── DB singleton ─────────────────────────────────────────────────────────────

let _db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (_db) return _db;

  _db = await SQLite.openDatabaseAsync("quotes.db");

  await _db.execAsync("PRAGMA journal_mode = WAL;");

  const versionRow = await _db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version"
  );
  let version = versionRow?.user_version ?? 0;

  // ── v0 → v1: Create initial table with timestamps ─────────────────────────
  if (version < 1) {
    await _db.execAsync(`
      CREATE TABLE IF NOT EXISTS quotes (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        quote      TEXT    NOT NULL,
        author     TEXT,
        tags       TEXT,
        created_at INTEGER NOT NULL DEFAULT (strftime('%s','now')),
        updated_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))
      );
    `);
    await _db.execAsync("PRAGMA user_version = 1");
    version = 1;
  }

  // ── v1 → v2: Add timestamps to pre-existing DBs that lack the columns ─────
  // Uses ALTER TABLE which is safe to retry (catch ignores "already exists").
  // Also fires if version was 0 and jumped to 1 above (catches old installs).
  if (version < 2) {
    try {
      await _db.execAsync(
        "ALTER TABLE quotes ADD COLUMN created_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))"
      );
    } catch { /* column already exists — safe to ignore */ }
    try {
      await _db.execAsync(
        "ALTER TABLE quotes ADD COLUMN updated_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))"
      );
    } catch { /* column already exists — safe to ignore */ }
    await _db.execAsync("PRAGMA user_version = 2");
    version = 2;
  }

  return _db;
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export async function getAllQuotes(): Promise<Quote[]> {
  const db = await getDb();
  return db.getAllAsync<Quote>("SELECT * FROM quotes ORDER BY created_at DESC");
}

export async function insertQuote(
  quote: string,
  author: string | null,
  tags: string | null
): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    "INSERT INTO quotes (quote, author, tags) VALUES (?, ?, ?)",
    quote.trim(),
    author?.trim() || null,
    tags?.trim() || null
  );
  return result.lastInsertRowId;
}

export async function updateQuote(
  id: number,
  quote: string,
  author: string | null,
  tags: string | null
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    "UPDATE quotes SET quote = ?, author = ?, tags = ?, updated_at = strftime('%s','now') WHERE id = ?",
    quote.trim(),
    author?.trim() || null,
    tags?.trim() || null,
    id
  );
}

export async function deleteQuote(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM quotes WHERE id = ?", id);
}
