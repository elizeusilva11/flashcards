import { useCallback, useState } from 'react';
import { View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { listarBlocosComResumo, type BlocoResumo } from '@/db/biblioteca';
import { cores } from '@/tema';

const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : p}`;

export default function Biblioteca() {
  const db = useSQLiteContext();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [blocos, setBlocos] = useState<BlocoResumo[]>([]);

  useFocusEffect(
    useCallback(() => {
      listarBlocosComResumo(db).then(setBlocos);
    }, [db])
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: cores.fundo }}
      contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: 32 }}
      data={blocos}
      keyExtractor={(b) => String(b.id)}
      ListHeaderComponent={
        <View>
          <View style={estilos.tituloLinha}>
            <Ionicons name="library" size={28} color={cores.azul} />
            <Text style={estilos.titulo}>Biblioteca</Text>
          </View>
          <Text style={estilos.subtitulo}>
            Seus blocos, cards e notas. O número laranja mostra os cards para revisar hoje.
          </Text>

          <View style={estilos.atalhos}>
            <Pressable style={estilos.atalho} onPress={() => router.push('/gerenciar')}>
              <Ionicons name="folder-open" size={18} color={cores.azul} />
              <Text style={estilos.atalhoTexto}>Todos os cards</Text>
            </Pressable>
            <Pressable style={estilos.atalho} onPress={() => router.push('/notas')}>
              <Ionicons name="document-text" size={18} color={cores.azul} />
              <Text style={estilos.atalhoTexto}>Todas as notas</Text>
            </Pressable>
          </View>

          <Pressable style={estilos.botaoNovo} onPress={() => router.push('/novo-bloco')}>
            <Ionicons name="add" size={22} color="#fff" />
            <Text style={estilos.botaoNovoTexto}>Novo bloco</Text>
          </Pressable>

          <Text style={estilos.secao}>Seus blocos</Text>
        </View>
      }
      ListEmptyComponent={
        <Text style={estilos.vazio}>Nenhum bloco ainda. Crie o primeiro para começar.</Text>
      }
      renderItem={({ item }) => (
        <Pressable
          style={estilos.bloco}
          accessibilityRole="button"
          accessibilityLabel={`Bloco ${item.nome}`}
          onPress={() =>
            router.push({ pathname: '/bloco/[id]', params: { id: String(item.id) } })
          }
        >
          <View style={estilos.blocoIcone}>
            <Ionicons name="albums" size={22} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={estilos.blocoNome}>{item.nome}</Text>
            <Text style={estilos.blocoInfo}>
              {plural(item.total_cards, 'card', 'cards')} ·{' '}
              {plural(item.total_notas, 'nota', 'notas')}
            </Text>
          </View>
          {item.pendentes > 0 && (
            <View style={estilos.selo}>
              <Text style={estilos.seloTexto}>{item.pendentes}</Text>
            </View>
          )}
          <Ionicons name="chevron-forward" size={18} color={cores.cinza} />
        </Pressable>
      )}
    />
  );
}

const estilos = StyleSheet.create({
  tituloLinha: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titulo: { fontSize: 30, fontWeight: '800', color: cores.texto },
  subtitulo: { fontSize: 14, color: cores.textoSuave, marginTop: 6, marginBottom: 16 },
  atalhos: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  atalho: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#e9e7fb',
    borderRadius: 14,
    paddingVertical: 12,
  },
  atalhoTexto: { color: cores.azul, fontWeight: '700', fontSize: 13 },
  botaoNovo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#6d3ae0',
    borderRadius: 14,
    paddingVertical: 14,
  },
  botaoNovoTexto: { color: '#fff', fontWeight: '800', fontSize: 16 },
  secao: { fontSize: 18, fontWeight: '700', color: cores.texto, marginTop: 20, marginBottom: 8 },
  vazio: { color: cores.textoSuave, fontSize: 15, marginTop: 4 },
  bloco: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    elevation: 2,
  },
  blocoIcone: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6d3ae0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blocoNome: { fontSize: 17, fontWeight: '700', color: cores.texto },
  blocoInfo: { fontSize: 13, color: cores.textoSuave, marginTop: 2 },
  selo: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    paddingHorizontal: 8,
    backgroundColor: '#ff7a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seloTexto: { color: '#fff', fontWeight: '800', fontSize: 13 },
});