import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { criarBloco, listarBlocos, type Bloco } from '@/db/cards';

export default function NovoBloco() {
  const db = useSQLiteContext();
  const [nome, setNome] = useState('');
  const [blocos, setBlocos] = useState<Bloco[]>([]);

  const carregar = useCallback(async () => {
    setBlocos(await listarBlocos(db));
  }, [db]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function salvar() {
    const texto = nome.trim();
    if (!texto) return;
    await criarBloco(db, texto);
    setNome('');
    await carregar();
  }

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Novo bloco</Text>

      <TextInput
        style={estilos.campo}
        placeholder="Ex.: Direito Tributário"
        placeholderTextColor="#999"
        value={nome}
        onChangeText={setNome}
      />

      <Pressable style={estilos.botao} onPress={salvar}>
        <Text style={estilos.botaoTexto}>Salvar</Text>
      </Pressable>

      <Text style={estilos.subtitulo}>Seus blocos</Text>
      <FlatList
        data={blocos}
        keyExtractor={(b) => String(b.id)}
        ListEmptyComponent={<Text style={estilos.vazio}>Nenhum bloco ainda.</Text>}
        renderItem={({ item }) => (
          <View style={estilos.item}>
            <Text style={estilos.itemTexto}>{item.nome}</Text>
          </View>
        )}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  campo: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#000',
    backgroundColor: '#fff',
  },
  botao: {
    backgroundColor: '#5b4bdb',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  botaoTexto: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  subtitulo: { fontSize: 18, fontWeight: '600', marginTop: 28, marginBottom: 8 },
  vazio: { color: '#888', marginTop: 8 },
  item: {
    backgroundColor: '#f1effd',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
  },
  itemTexto: { fontSize: 16, color: '#222' },
});