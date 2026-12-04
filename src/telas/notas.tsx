import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
  Modal,
  Alert,
  StyleSheet,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { listarTodosBlocos, type Bloco } from '@/db/cards';
import {
  listarNotas,
  criarNota,
  atualizarNota,
  excluirNota,
  type Nota,
} from '@/db/notas';
import { useLocalSearchParams } from 'expo-router';


function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR');
}

type ChipProps = { rotulo: string; ativo: boolean; onPress: () => void };

function Chip({ rotulo, ativo, onPress }: ChipProps) {
  return (
    <Pressable onPress={onPress} style={[estilos.chip, ativo && estilos.chipAtivo]}>
      <Text style={[estilos.chipTexto, ativo && estilos.chipTextoAtivo]}>
        {rotulo}
      </Text>
    </Pressable>
  );
}

export default function Notas() {
  const db = useSQLiteContext();
  const { blocoId: blocoParam } = useLocalSearchParams<{ blocoId?: string }>();
  const [blocos, setBlocos] = useState<Bloco[]>([]);
  const [notas, setNotas] = useState<Nota[]>([]);
  const [filtro, setFiltro] = useState<number | null>(blocoParam ? Number(blocoParam) : null); 

  // null = editor fechado | { id: null } = nota nova | { id: 3 } = editando
  const [aberta, setAberta] = useState<{ id: number | null } | null>(null);
  const [titulo, setTitulo] = useState('');
  const [conteudo, setConteudo] = useState('');
  const [blocoNota, setBlocoNota] = useState<number | null>(null);

  useEffect(() => {
    listarTodosBlocos(db).then(setBlocos);
  }, [db]);

  const carregar = useCallback(async () => {
    setNotas(await listarNotas(db, filtro));
  }, [db, filtro]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function novaNota() {
    setTitulo('');
    setConteudo('');
    setBlocoNota(filtro); // se há filtro ativo, a nota já nasce nesse bloco
    setAberta({ id: null });
  }

  function abrirNota(n: Nota) {
    setTitulo(n.titulo);
    setConteudo(n.conteudo);
    setBlocoNota(n.bloco_id);
    setAberta({ id: n.id });
  }

  async function salvar() {
    if (!aberta) return;
    if (!titulo.trim() && !conteudo.trim()) {
      setAberta(null);
      return;
    }
    const tituloFinal = titulo.trim() || 'Sem título';
    if (aberta.id === null) {
      await criarNota(db, tituloFinal, conteudo, blocoNota);
    } else {
      await atualizarNota(db, aberta.id, tituloFinal, conteudo, blocoNota);
    }
    setAberta(null);
    await carregar();
  }

  function confirmarExclusao() {
    if (!aberta || aberta.id === null) return;
    const id = aberta.id;
    Alert.alert('Excluir nota', 'Essa ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await excluirNota(db, id);
          setAberta(null);
          await carregar();
        },
      },
    ]);
  }

  return (
    <View style={estilos.container}>
      <View style={estilos.cabecalho}>
        <Text style={estilos.titulo}>Notas</Text>
        <Pressable style={estilos.botaoNova} onPress={novaNota}>
          <Text style={estilos.botaoNovaTexto}>+ Nova</Text>
        </Pressable>
      </View>

      {/* Filtro por bloco */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={estilos.faixa}>
        <Chip rotulo="Todas" ativo={filtro === null} onPress={() => setFiltro(null)} />
        {blocos.map((b) => (
          <Chip
            key={b.id}
            rotulo={b.nome}
            ativo={filtro === b.id}
            onPress={() => setFiltro(b.id)}
          />
        ))}
      </ScrollView>

      <FlatList
        data={notas}
        keyExtractor={(n) => String(n.id)}
        ListEmptyComponent={<Text style={estilos.vazio}>Nenhuma nota aqui.</Text>}
        renderItem={({ item }) => (
          <Pressable style={estilos.item} onPress={() => abrirNota(item)}>
            <Text style={estilos.itemTitulo} numberOfLines={1}>
              {item.titulo}
            </Text>
            {item.bloco_nome && (
              <Text style={estilos.itemBloco}>📁 {item.bloco_nome}</Text>
            )}
            <Text style={estilos.itemPrevia} numberOfLines={2}>
              {item.conteudo || 'Sem conteúdo'}
            </Text>
            <Text style={estilos.itemData}>
              Editada em {formatarData(item.atualizado_em)}
            </Text>
          </Pressable>
        )}
      />

      <Modal visible={aberta !== null} animationType="slide" onRequestClose={salvar}>
        <View style={estilos.editor}>
          <View style={estilos.barra}>
            <Pressable onPress={salvar}>
              <Text style={estilos.barraSalvar}>Salvar e voltar</Text>
            </Pressable>
            {aberta?.id !== null && (
              <Pressable onPress={confirmarExclusao}>
                <Text style={estilos.barraExcluir}>Excluir</Text>
              </Pressable>
            )}
          </View>

          <Text style={estilos.rotulo}>Bloco</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={estilos.faixa}
          >
            <Chip
              rotulo="Sem bloco"
              ativo={blocoNota === null}
              onPress={() => setBlocoNota(null)}
            />
            {blocos.map((b) => (
              <Chip
                key={b.id}
                rotulo={b.nome}
                ativo={blocoNota === b.id}
                onPress={() => setBlocoNota(b.id)}
              />
            ))}
          </ScrollView>

          <TextInput
            style={estilos.campoTitulo}
            placeholder="Título"
            placeholderTextColor="#999"
            value={titulo}
            onChangeText={setTitulo}
          />
          <TextInput
            style={estilos.campoConteudo}
            placeholder="Escreva sua nota..."
            placeholderTextColor="#999"
            multiline
            value={conteudo}
            onChangeText={setConteudo}
          />
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 20 },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titulo: { fontSize: 24, fontWeight: 'bold' },
  botaoNova: {
    backgroundColor: '#5b4bdb',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  botaoNovaTexto: { color: '#fff', fontWeight: 'bold' },
  faixa: { flexGrow: 0, marginBottom: 12 },
  chip: {
    borderWidth: 1,
    borderColor: '#cfc9f5',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
  },
  chipAtivo: { backgroundColor: '#5b4bdb', borderColor: '#5b4bdb' },
  chipTexto: { color: '#5b4bdb' },
  chipTextoAtivo: { color: '#fff', fontWeight: 'bold' },
  vazio: { color: '#888', fontSize: 16, marginTop: 8 },
  item: {
    backgroundColor: '#f1effd',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  itemTitulo: { fontSize: 17, fontWeight: '600', color: '#222' },
  itemBloco: { fontSize: 12, color: '#5b4bdb', marginTop: 4 },
  itemPrevia: { fontSize: 14, color: '#555', marginTop: 4 },
  itemData: { fontSize: 12, color: '#888', marginTop: 8 },
  editor: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#fff' },
  barra: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  barraSalvar: { color: '#5b4bdb', fontSize: 16, fontWeight: 'bold' },
  barraExcluir: { color: '#d64545', fontSize: 16 },
  rotulo: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  campoTitulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  campoConteudo: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    marginTop: 12,
    textAlignVertical: 'top',
  },
});