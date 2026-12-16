import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "./schema";
import { seedIfEmpty } from "./seed";

declare global {
  // eslint-disable-next-line no-var
  var __lammaDb: DatabaseSync | undefined;
  // eslint-disable-next-line no-var
  var __lammaDbPath: string | undefined;
}

function resolveDbPath(): string {
  const configured = process.env.LAMMA_DB_PATH;
  if (configured && configured.trim()) {
    return path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured.trim());
  }
  return path.join(process.cwd(), "data", "lamma.db");
}

function createDatabase(file: string): DatabaseSync {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(SCHEMA_SQL);
  seedIfEmpty(db);
  return db;
}

/**
 * Single shared SQLite connection kept on globalThis so Next.js hot reload
 * and route workers reuse the same handle.
 */
export function getDb(): DatabaseSync {
  const file = resolveDbPath();
  if (!globalThis.__lammaDb || globalThis.__lammaDbPath !== file) {
    globalThis.__lammaDb = createDatabase(file);
    globalThis.__lammaDbPath = file;
  }
  return globalThis.__lammaDb;
}

export function runInTransaction<T>(fn: (db: DatabaseSync) => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn(db);
    db.exec("COMMIT");
    return result;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // ignore rollback errors
    }
    throw error;
  }
}
