import { type SQLiteDatabase } from 'expo-sqlite';
import { dataISO } from '@/services/revisao';

export type DiaGrafico = { rotulo: string; total: number };

export type StatBloco = {
  id: number;
  nome: string;
  total: number;
  pendentes: number;
  revisoes: number;
  acertos: number;
};

export type Estatisticas = {
  revisadosHoje: number;
  pendentes: number;
  sequencia: number;
  revisoes30: number;
  acertos30: number;
  totalCards: number;
  cardsMaduros: number;
  semana: DiaGrafico[];
  blocos: StatBloco[];
};

function diasAtras(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

async function contar(db: SQLiteDatabase, sql: string, ...params: (string | number)[]) {
  const r = await db.getFirstAsync<{ n: number }>(sql, ...params);
  return r?.n ?? 0;
}

export async function carregarEstatisticas(db: SQLiteDatabase): Promise<Estatisticas> {
  const hoje = dataISO();
  const desde30 = dataISO(diasAtras(29));
  const desde7 = dataISO(diasAtras(6));

  const revisadosHoje = await contar(db, 'SELECT COUNT(*) AS n FROM revisoes WHERE data = ?', hoje);
  const pendentes = await contar(db, 'SELECT COUNT(*) AS n FROM cards WHERE proxima_revisao <= ?', hoje);
  const revisoes30 = await contar(db, 'SELECT COUNT(*) AS n FROM revisoes WHERE data >= ?', desde30);
  const acertos30 = await contar(
    db,
    "SELECT COUNT(*) AS n FROM revisoes WHERE data >= ? AND resposta <> 'errei'",
    desde30
  );
  const totalCards = await contar(db, 'SELECT COUNT(*) AS n FROM cards');
  const cardsMaduros = await contar(db, 'SELECT COUNT(*) AS n FROM cards WHERE intervalo_dias >= 21');

  // Sequência: dias seguidos com revisão (ainda vale se hoje ainda não revisou)
  const dias = await db.getAllAsync<{ data: string }>(
    'SELECT DISTINCT data FROM revisoes ORDER BY data DESC LIMIT 400'
  );
  const conjunto = new Set(dias.map((d) => d.data));
  let sequencia = 0;
  let i = conjunto.has(hoje) ? 0 : 1;
  while (conjunto.has(dataISO(diasAtras(i)))) {
    sequencia++;
    i++;
  }

  // Revisões por dia, últimos 7 dias
  const porDia = await db.getAllAsync<{ data: string; n: number }>(
    'SELECT data, COUNT(*) AS n FROM revisoes WHERE data >= ? GROUP BY data',
    desde7
  );
  const mapa = new Map(porDia.map((r) => [r.data, r.n]));
  const letras = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const semana: DiaGrafico[] = [];
  for (let k = 6; k >= 0; k--) {
    const d = diasAtras(k);
    semana.push({ rotulo: letras[d.getDay()], total: mapa.get(dataISO(d)) ?? 0 });
  }

  const blocos = await db.getAllAsync<StatBloco>(
    `SELECT b.id, b.nome,
      (SELECT COUNT(*) FROM cards c WHERE c.bloco_id = b.id) AS total,
      (SELECT COUNT(*) FROM cards c WHERE c.bloco_id = b.id AND c.proxima_revisao <= ?) AS pendentes,
      (SELECT COUNT(*) FROM revisoes r WHERE r.bloco_id = b.id AND r.data >= ?) AS revisoes,
      (SELECT COUNT(*) FROM revisoes r WHERE r.bloco_id = b.id AND r.data >= ? AND r.resposta <> 'errei') AS acertos
     FROM blocos b ORDER BY b.nome`,
    hoje,
    desde30,
    desde30
  );

  return {
    revisadosHoje,
    pendentes,
    sequencia,
    revisoes30,
    acertos30,
    totalCards,
    cardsMaduros,
    semana,
    blocos,
  };
}