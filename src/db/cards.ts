import { type SQLiteDatabase } from 'expo-sqlite';
import { calcularProximaRevisao, type Resposta } from '@/services/revisao';
import { dataISO } from '@/services/revisao';
export type Bloco = {
  id: number;
  nome: string;
  bloco_pai_id: number | null;
};

export type Card = {
  id: number;
  bloco_id: number;
  pergunta: string;
  resposta: string;
  proxima_revisao: string | null;
  intervalo_dias: number;
};

// BLOCOS

export async function criarBloco(
  db: SQLiteDatabase,
  nome: string,
  blocoPaiId: number | null = null
) {
  const r = await db.runAsync(
    'INSERT INTO blocos (nome, bloco_pai_id) VALUES (?, ?)',
    nome,
    blocoPaiId
  );
  return r.lastInsertRowId;
}

export async function listarBlocos(
  db: SQLiteDatabase,
  blocoPaiId: number | null = null
) {
  if (blocoPaiId === null) {
    return db.getAllAsync<Bloco>(
      'SELECT * FROM blocos WHERE bloco_pai_id IS NULL ORDER BY nome'
    );
  }
  return db.getAllAsync<Bloco>(
    'SELECT * FROM blocos WHERE bloco_pai_id = ? ORDER BY nome',
    blocoPaiId
  );
}

// CARDS

export async function criarCard(
  db: SQLiteDatabase,
  blocoId: number,
  pergunta: string,
  resposta: string
) {
  const hoje = dataISO();
  const r = await db.runAsync(
    'INSERT INTO cards (bloco_id, pergunta, resposta, proxima_revisao) VALUES (?, ?, ?, ?)',
    blocoId,
    pergunta,
    resposta,
    hoje
  );
  return r.lastInsertRowId;
}

export async function listarCards(db: SQLiteDatabase, blocoId: number) {
  return db.getAllAsync<Card>(
    'SELECT * FROM cards WHERE bloco_id = ? ORDER BY id',
    blocoId
  );
}

export async function listarCardsParaRevisar(
  db: SQLiteDatabase,
  blocoId: number | null = null
) {
  const hoje = dataISO();
  if (blocoId === null) {
    return db.getAllAsync<Card>(
      'SELECT * FROM cards WHERE proxima_revisao <= ? ORDER BY proxima_revisao',
      hoje
    );
  }
  return db.getAllAsync<Card>(
    'SELECT * FROM cards WHERE proxima_revisao <= ? AND bloco_id = ? ORDER BY proxima_revisao',
    hoje,
    blocoId
  );
}



export async function registrarRevisao(
  db: SQLiteDatabase,
  card: Card,
  resposta: Resposta
) {
  const { intervalo_dias, proxima_revisao } = calcularProximaRevisao(
    card.intervalo_dias,
    resposta
  );
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE cards SET intervalo_dias = ?, proxima_revisao = ? WHERE id = ?',
      intervalo_dias,
      proxima_revisao,
      card.id
    );
    await db.runAsync(
      'INSERT INTO revisoes (card_id, bloco_id, resposta, data) VALUES (?, ?, ?, ?)',
      card.id,
      card.bloco_id,
      resposta,
      dataISO()
    );
  });
}
export async function listarTodosBlocos(db: SQLiteDatabase) {
  return db.getAllAsync<Bloco>('SELECT * FROM blocos ORDER BY nome');
}


export async function atualizarCard(
  db: SQLiteDatabase,
  id: number,
  pergunta: string,
  resposta: string
) {
  await db.runAsync(
    'UPDATE cards SET pergunta = ?, resposta = ? WHERE id = ?',
    pergunta,
    resposta,
    id
  );
}

export async function excluirCard(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM cards WHERE id = ?', id);
}
export async function resumoInicio(db: SQLiteDatabase) {
  const b = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM blocos');
  const c = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM cards WHERE proxima_revisao <= ?',
    dataISO()
  );
  return { blocos: b?.n ?? 0, paraRevisar: c?.n ?? 0 };
}