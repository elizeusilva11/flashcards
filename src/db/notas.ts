import { type SQLiteDatabase } from 'expo-sqlite';

export type Nota = {
  id: number;
  titulo: string;
  conteudo: string;
  bloco_id: number | null;
  bloco_nome: string | null;
  criado_em: string;
  atualizado_em: string;
};

export async function criarNota(
  db: SQLiteDatabase,
  titulo: string,
  conteudo: string,
  blocoId: number | null
) {
  const agora = new Date().toISOString();
  const r = await db.runAsync(
    'INSERT INTO notas (titulo, conteudo, bloco_id, criado_em, atualizado_em) VALUES (?, ?, ?, ?, ?)',
    titulo,
    conteudo,
    blocoId,
    agora,
    agora
  );
  return r.lastInsertRowId;
}

// Sem argumento: todas as notas. Com blocoId: só as daquele bloco.
export async function listarNotas(db: SQLiteDatabase, blocoId: number | null = null) {
  const base = `
    SELECT n.*, b.nome AS bloco_nome
    FROM notas n
    LEFT JOIN blocos b ON b.id = n.bloco_id
  `;
  if (blocoId === null) {
    return db.getAllAsync<Nota>(`${base} ORDER BY n.atualizado_em DESC`);
  }
  return db.getAllAsync<Nota>(
    `${base} WHERE n.bloco_id = ? ORDER BY n.atualizado_em DESC`,
    blocoId
  );
}

export async function atualizarNota(
  db: SQLiteDatabase,
  id: number,
  titulo: string,
  conteudo: string,
  blocoId: number | null
) {
  await db.runAsync(
    'UPDATE notas SET titulo = ?, conteudo = ?, bloco_id = ?, atualizado_em = ? WHERE id = ?',
    titulo,
    conteudo,
    blocoId,
    new Date().toISOString(),
    id
  );
}

export async function excluirNota(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM notas WHERE id = ?', id);
}