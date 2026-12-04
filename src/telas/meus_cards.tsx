import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  Modal,
  Alert,
  StyleSheet,
}
from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import {
  listarTodosBlocos,
  listarCards,
  atualizarCard,
  excluirCard,
  type Bloco,
  type Card,
} from '@/db/cards';
import { useLocalSearchParams } from 'expo-router';

const { blocoId: blocoParam } = useLocalSearchParams<{ blocoId?: string }>();

function formatarData(iso: string | null) {
  if (!iso) return '-';
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

export default function MeusCards() {
  const db = useSQLiteContext();
  const [blocos, setBlocos] = useState<Bloco[]>([]);
  const [blocoId, setBlocoId] = useState<number | null>(null);
  const [cards, setCards] = useState<Card[]>([]);

  const [editando, setEditando] = useState<Card | null>(null);
  const [pergunta, setPergunta] = useState('');
  const [resposta, setResposta] = useState('');

  const { blocoId: blocoParam } = useLocalSearchParams<{ blocoId?: string }>();

  useEffect(() => {
  (async () => {
    const lista = await listarTodosBlocos(db);
    setBlocos(lista);
    const inicial = blocoParam ? Number(blocoParam) : null;
    if (inicial !== null && lista.some((b) => b.id === inicial)) {
      setBlocoId(inicial);
    } else if (lista.length > 0) {
      setBlocoId(lista[0].id);
    }
  })();
}, [db, blocoParam]);


  const carregarCards = useCallback(async () => {
    if (blocoId === null) return;
    setCards(await listarCards(db, blocoId));
  }, [db, blocoId]);

  useEffect(() => {
    carregarCards();
  }, [carregarCards]);

  function abrirEdicao(card: Card) {
    setEditando(card);
    setPergunta(card.pergunta);
    setResposta(card.resposta);
  }

  async function salvarEdicao() {
    if (!editando || !pergunta.trim() || !resposta.trim()) return;
    await atualizarCard(db, editando.id, pergunta.trim(), resposta.trim());
    setEditando(null);
    await carregarCards();
  }

  function confirmarExclusao() {
    if (!editando) return;
    Alert.alert('Excluir card', 'Essa ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await excluirCard(db, editando.id);
          setEditando(null);
          await carregarCards();
        },
      },
    ]);
  }

  if (blocos.length === 0) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.vazio}>Crie um bloco primeiro.</Text>
      </View>
    );
  }

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Meus cards</Text>

      <View style={estilos.chips}>
        {blocos.map((b) => (
          <Pressable
            key={b.id}
            onPress={() => setBlocoId(b.id)}
            style={[estilos.chip, b.id === blocoId && estilos.chipAtivo]}
          >
            <Text
              style={[estilos.chipTexto, b.id === blocoId && estilos.chipTextoAtivo]}
            >
              {b.nome}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={estilos.contagem}>{cards.length} card(s) neste bloco</Text>

      <FlatList
        data={cards}
        keyExtractor={(c) => String(c.id)}
        ListEmptyComponent={<Text style={estilos.vazio}>Nenhum card neste bloco.</Text>}
        renderItem={({ item }) => (
          <Pressable style={estilos.item} onPress={() => abrirEdicao(item)}>
            <Text style={estilos.itemPergunta} numberOfLines={2}>
              {item.pergunta}
            </Text>
            <Text style={estilos.itemInfo}>
              Próxima revisão: {formatarData(item.proxima_revisao)}
            </Text>
          </Pressable>
        )}
      />

      <Modal visible={editando !== null} animationType="slide">
        <View style={estilos.modal}>
          <Text style={estilos.titulo}>Editar card</Text>

          <Text style={estilos.rotulo}>Pergunta</Text>
          <TextInput
            style={[estilos.campo, estilos.campoGrande]}
            multiline
            value={pergunta}
            onChangeText={setPergunta}
          />

          <Text style={estilos.rotulo}>Resposta</Text>
          <TextInput
            style={[estilos.campo, estilos.campoGrande]}
            multiline
            value={resposta}
            onChangeText={setResposta}
          />

          <Pressable style={estilos.botao} onPress={salvarEdicao}>
            <Text style={estilos.botaoTexto}>Salvar alterações</Text>
          </Pressable>
          <Pressable style={estilos.botaoSecundario} onPress={() => setEditando(null)}>
            <Text style={estilos.botaoSecundarioTexto}>Cancelar</Text>
          </Pressable>
          <Pressable style={estilos.botaoExcluir} onPress={confirmarExclusao}>
            <Text style={estilos.botaoExcluirTexto}>Excluir card</Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 20 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  vazio: { color: '#888', fontSize: 16, marginTop: 8 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: '#cfc9f5',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  chipAtivo: { backgroundColor: '#5b4bdb', borderColor: '#5b4bdb' },
  chipTexto: { color: '#5b4bdb' },
  chipTextoAtivo: { color: '#fff', fontWeight: 'bold' },
  contagem: { color: '#888', marginVertical: 12 },
  item: {
    backgroundColor: '#f1effd',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  itemPergunta: { fontSize: 16, color: '#222' },
  itemInfo: { fontSize: 12, color: '#777', marginTop: 6 },
  modal: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#fff' },
  rotulo: { fontSize: 14, fontWeight: '600', marginTop: 16, marginBottom: 6 },
  campo: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#000',
    backgroundColor: '#fff',
  },
  campoGrande: { minHeight: 100, textAlignVertical: 'top' },
  botao: {
    backgroundColor: '#5b4bdb',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  botaoTexto: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  botaoSecundario: { padding: 14, alignItems: 'center', marginTop: 4 },
  botaoSecundarioTexto: { color: '#5b4bdb', fontSize: 16 },
  botaoExcluir: { padding: 14, alignItems: 'center' },
  botaoExcluirTexto: { color: '#d64545', fontSize: 16, fontWeight: 'bold' },
});