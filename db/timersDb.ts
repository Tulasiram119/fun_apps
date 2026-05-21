import * as SQLite from "expo-sqlite";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SavedPomodoro {
  id: number;
  name: string;
  focus_minutes: number;
  break_minutes: number;
  created_at: number;
}

export interface SavedTimer {
  id: number;
  name: string;
  total_seconds: number;
  created_at: number;
}

export interface SavedStopwatch {
  id: number;
  name: string;
  created_at: number;
}

// ─── DB Initialisation ────────────────────────────────────────────────────────

let _db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync("fun_apps_timers.db");
  await _db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS saved_pomodoros (
      id            INTEGER PRIMARY KEY NOT NULL,
      name          TEXT    NOT NULL,
      focus_minutes INTEGER NOT NULL,
      break_minutes INTEGER NOT NULL,
      created_at    INTEGER NOT NULL DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS saved_timers (
      id            INTEGER PRIMARY KEY NOT NULL,
      name          TEXT    NOT NULL,
      total_seconds INTEGER NOT NULL,
      created_at    INTEGER NOT NULL DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS saved_stopwatches (
      id            INTEGER PRIMARY KEY NOT NULL,
      name          TEXT    NOT NULL,
      created_at    INTEGER NOT NULL DEFAULT (strftime('%s','now'))
    );
  `);
  return _db;
}

// ─── Pomodoro CRUD ────────────────────────────────────────────────────────────

export async function getAllPomodoros(): Promise<SavedPomodoro[]> {
  const db = await getDb();
  return db.getAllAsync<SavedPomodoro>(
    "SELECT * FROM saved_pomodoros ORDER BY created_at DESC"
  );
}

export async function savePomodoro(
  name: string,
  focusMinutes: number,
  breakMinutes: number
): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    "INSERT INTO saved_pomodoros (name, focus_minutes, break_minutes) VALUES (?, ?, ?)",
    name.trim(),
    focusMinutes,
    breakMinutes
  );
  return result.lastInsertRowId;
}

export async function deletePomodoro(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM saved_pomodoros WHERE id = ?", id);
}

// ─── Timer CRUD ───────────────────────────────────────────────────────────────

export async function getAllTimers(): Promise<SavedTimer[]> {
  const db = await getDb();
  return db.getAllAsync<SavedTimer>(
    "SELECT * FROM saved_timers ORDER BY created_at DESC"
  );
}

export async function saveTimer(
  name: string,
  totalSeconds: number
): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    "INSERT INTO saved_timers (name, total_seconds) VALUES (?, ?)",
    name.trim(),
    totalSeconds
  );
  return result.lastInsertRowId;
}

export async function deleteTimer(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM saved_timers WHERE id = ?", id);
}

// ─── Stopwatch CRUD ───────────────────────────────────────────────────────────

export async function getAllStopwatches(): Promise<SavedStopwatch[]> {
  const db = await getDb();
  return db.getAllAsync<SavedStopwatch>(
    "SELECT * FROM saved_stopwatches ORDER BY created_at DESC"
  );
}

export async function saveStopwatch(name: string): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    "INSERT INTO saved_stopwatches (name) VALUES (?)",
    name.trim()
  );
  return result.lastInsertRowId;
}

export async function deleteStopwatch(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM saved_stopwatches WHERE id = ?", id);
}
