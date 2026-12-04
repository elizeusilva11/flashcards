import { type SQLiteDatabase } from 'expo-sqlite';
import { dataISO } from '@/services/revisao';
import { type Bloco } from '@/db/cards';

export type BlocoResumo = Bloco & {
  total_cards: number;
  pendentes: number;
  total_notas: number;
};

const SQL = `
  SELECT b.*,
    (SELECT COUNT(*) FROM cards c WHERE c.bloco_id = b.id) AS total_cards,
    (SELECT COUNT(*) FROM cards c WHERE c.bloco_id = b.id AND c.proxima_revisao <= ?) AS pendentes,
    (SELECT COUNT(*) FROM notas n WHERE n.bloco_id = b.id) AS total_notas
  FROM blocos b
`;

export function listarBlocosComResumo(db: SQLiteDatabase) {
  return db.getAllAsync<BlocoResumo>(`${SQL} ORDER BY b.nome`, dataISO());
}

export function buscarBlocoComResumo(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<BlocoResumo>(`${SQL} WHERE b.id = ?`, dataISO(), id);
}