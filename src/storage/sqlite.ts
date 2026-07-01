import * as SQLite from "expo-sqlite";

const DB_NAME = "fmds.db";

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
    await dbInstance.execAsync(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        applied_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
  }
  return dbInstance;
}

export interface Migration {
  name: string;
  up: (db: SQLite.SQLiteDatabase) => Promise<void>;
}

/**
 * Migration framework. Business modules will register their own
 * migrations later. Foundation defines no business tables.
 */
export async function runMigrations(migrations: Migration[]): Promise<void> {
  const db = await getDb();
  for (const m of migrations) {
    const row = await db.getFirstAsync<{ name: string }>(
      "SELECT name FROM _migrations WHERE name = ?",
      m.name,
    );
    if (row) continue;
    await db.withTransactionAsync(async () => {
      await m.up(db);
      await db.runAsync("INSERT INTO _migrations (name) VALUES (?)", m.name);
    });
  }
}
