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
      CREATE TABLE IF NOT EXISTS notas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      conteudo TEXT NOT NULL DEFAULT '',
      criado_em TEXT NOT NULL,
      atualizado_em TEXT NOT NULL
    );
        CREATE TABLE IF NOT EXISTS revisoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      card_id INTEGER NOT NULL,
      bloco_id INTEGER NOT NULL,
      resposta TEXT NOT NULL,
      data TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_revisoes_data ON revisoes(data);
  `);
  // Migração: vincula notas a blocos (coluna opcional)
  const colunas = await db.getAllAsync<{ name: string }>(
    'PRAGMA table_info(notas)'
  );
  if (!colunas.some((c) => c.name === 'bloco_id')) {
    await db.execAsync(
      'ALTER TABLE notas ADD COLUMN bloco_id INTEGER REFERENCES blocos(id) ON DELETE SET NULL'
    );
  }


}
  