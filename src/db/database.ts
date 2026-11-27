import { type SQLiteDatabase } from 'expo-sqlite';

export async function iniciarBanco(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS blocos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      bloco_pai_id INTEGER,
      FOREIGN KEY (bloco_pai_id) REFERENCES blocos(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bloco_id INTEGER NOT NULL,
      pergunta TEXT NOT NULL,
      resposta TEXT NOT NULL,
      proxima_revisao TEXT,
      intervalo_dias INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (bloco_id) REFERENCES blocos(id) ON DELETE CASCADE
    );
  `);
}