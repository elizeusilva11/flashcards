import { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { carregarEstatisticas, type Estatisticas as Dados } from '@/db/estatisticas';
import { cores } from '@/tema';

type TileProps = { rotulo: string; valor: string; cor: string; detalhe?: string };

function Tile({ rotulo, valor, cor, detalhe }: TileProps) {
  return (
    <View style={estilos.tile}>
      <Text style={estilos.tileRotulo}>{rotulo}</Text>
      <Text style={[estilos.tileValor, { color: cor }]}>{valor}</Text>
      {detalhe ? <Text style={estilos.tileDetalhe}>{detalhe}</Text> : null}
    </View>
  );
}

export default function Estatisticas() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const [d, setD] = useState<Dados | null>(null);

  useFocusEffect(
    useCallback(() => {
      carregarEstatisticas(db).then(setD);
    }, [db])
  );

  if (!d) return null;

  const taxa = d.revisoes30 > 0 ? Math.round((d.acertos30 / d.revisoes30) * 100) : null;
  const maxDia = Math.max(1, ...d.semana.map((s) => s.total));
  const pctMaduros = d.totalCards > 0 ? d.cardsMaduros / d.totalCards : 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: cores.fundo }}
      contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: 32 }}
    >
      <View style={estilos.tituloLinha}>
        <Ionicons name="stats-chart" size={28} color={cores.azul} />
        <Text style={estilos.titulo}>Estatísticas</Text>
      </View>

      {d.revisoes30 === 0 && (
        <Text style={estilos.aviso}>
          As estatísticas começam a contar a partir da próxima revisão que você fizer.
        </Text>
      )}

      <View style={estilos.linha}>
        <Tile rotulo="Revisados hoje" valor={String(d.revisadosHoje)} cor={cores.azul} />
        <Tile rotulo="Para revisar" valor={String(d.pendentes)} cor="#ff7a1a" />
      </View>
      <View style={estilos.linha}>
        <Tile
          rotulo="🔥 Sequência"
          valor={String(d.sequencia)}
          cor="#e2552d"
          detalhe={d.sequencia === 1 ? 'dia seguido' : 'dias seguidos'}
        />
        <Tile
          rotulo="Acertos (30 dias)"
          valor={taxa === null ? '–' : `${taxa}%`}
          cor="#09b27f"
          detalhe={d.revisoes30 > 0 ? `${d.acertos30} de ${d.revisoes30}` : undefined}
        />
      </View>

      <Text style={estilos.secao}>Últimos 7 dias</Text>
      <View style={estilos.caixa}>
        <View style={estilos.grafico}>
          {d.semana.map((s, i) => (
            <View key={i} style={estilos.coluna}>
              <Text style={estilos.barraNumero}>{s.total > 0 ? s.total : ''}</Text>
              <View
                style={[
                  estilos.barra,
                  {
                    height: 6 + (s.total / maxDia) * 84,
                    backgroundColor: s.total > 0 ? cores.azul : '#dcdcf0',
                  },
                ]}
              />
              <Text style={[estilos.barraRotulo, i === 6 && estilos.barraHoje]}>
                {s.rotulo}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Text style={estilos.secao}>Seus cards</Text>
      <View style={estilos.caixa}>
        <Text style={estilos.textoLinha}>
          {d.cardsMaduros} de {d.totalCards} card(s) consolidados
        </Text>
        <View style={estilos.trilho}>
          <View style={[estilos.preenchido, { width: `${pctMaduros * 100}%` }]} />
        </View>
        <Text style={estilos.legenda}>Consolidado = revisão agendada para 21 dias ou mais.</Text>
      </View>

      <Text style={estilos.secao}>Por bloco</Text>
      {d.blocos.length === 0 ? (
        <Text style={estilos.legenda}>Crie um bloco para ver as estatísticas por tema.</Text>
      ) : (
        d.blocos.map((b) => (
          <View key={b.id} style={estilos.blocoItem}>
            <View style={{ flex: 1 }}>
              <Text style={estilos.blocoNome}>{b.nome}</Text>
              <Text style={estilos.legenda}>
                {b.total} card(s) · {b.pendentes} para revisar
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={estilos.blocoTaxa}>
                {b.revisoes > 0 ? `${Math.round((b.acertos / b.revisoes) * 100)}%` : '–'}
              </Text>
              <Text style={estilos.legenda}>acertos</Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tituloLinha: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  titulo: { fontSize: 30, fontWeight: '800', color: cores.texto },
  aviso: {
    backgroundColor: '#fff6dd',
    color: '#6b5200',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  linha: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  tile: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    elevation: 2,
  },
  tileRotulo: { fontSize: 13, color: cores.textoSuave },
  tileValor: { fontSize: 34, fontWeight: '800', marginTop: 4 },
  tileDetalhe: { fontSize: 12, color: cores.textoSuave },
  secao: { fontSize: 18, fontWeight: '700', color: cores.texto, marginTop: 12, marginBottom: 8 },
  caixa: { backgroundColor: '#fff', borderRadius: 16, padding: 16, elevation: 2 },
  grafico: { flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: 8 },
  coluna: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  barra: { width: '70%', borderRadius: 6 },
  barraNumero: { fontSize: 12, color: cores.textoSuave, marginBottom: 2, height: 16 },
  barraRotulo: { fontSize: 12, color: cores.cinza, marginTop: 4 },
  barraHoje: { color: cores.azul, fontWeight: '800' },
  textoLinha: { fontSize: 15, color: cores.texto, marginBottom: 8 },
  trilho: { height: 10, borderRadius: 5, backgroundColor: '#e4e2f7', overflow: 'hidden' },
  preenchido: { height: 10, backgroundColor: '#09b27f' },
  legenda: { fontSize: 12, color: cores.textoSuave, marginTop: 6 },
  blocoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    elevation: 1,
  },
  blocoNome: { fontSize: 16, fontWeight: '600', color: cores.texto },
  blocoTaxa: { fontSize: 20, fontWeight: '800', color: '#09b27f' },
});