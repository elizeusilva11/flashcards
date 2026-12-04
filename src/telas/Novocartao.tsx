import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { criarCard, listarTodosBlocos, type Bloco } from '@/db/cards';
import { useLocalSearchParams } from 'expo-router';

export default function NovoCartao() {
  const db = useSQLiteContext();
  const [blocos, setBlocos] = useState<Bloco[]>([]);
  const [blocoId, setBlocoId] = useState<number | null>(null);
  const [pergunta, setPergunta] = useState('');
  const [resposta, setResposta] = useState('');
  const [aviso, setAviso] = useState('');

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

  async function salvar() {
    if (blocoId === null || !pergunta.trim() || !resposta.trim()) {
      setAviso('Escolha um bloco e preencha pergunta e resposta.');
      return;
    }
    await criarCard(db, blocoId, pergunta.trim(), resposta.trim());
    setPergunta('');
    setResposta('');
    setAviso('Card salvo!');
  }

  if (blocos.length === 0) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.vazio}>Crie um bloco primeiro.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={estilos.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={estilos.titulo}>Novo cartão</Text>

      <Text style={estilos.rotulo}>Bloco</Text>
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

      <Text style={estilos.rotulo}>Pergunta</Text>
      <TextInput
        style={[estilos.campo, estilos.campoGrande]}
        placeholder="Ex.: Quais são as espécies de tributos?"
        placeholderTextColor="#999"
        multiline
        value={pergunta}
        onChangeText={(t) => {
          setPergunta(t);
          setAviso('');
        }}
      />

      <Text style={estilos.rotulo}>Resposta</Text>
      <TextInput
        style={[estilos.campo, estilos.campoGrande]}
        placeholder="Digite a resposta"
        placeholderTextColor="#999"
        multiline
        value={resposta}
        onChangeText={(t) => {
          setResposta(t);
          setAviso('');
        }}
      />

      <Pressable style={estilos.botao} onPress={salvar}>
        <Text style={estilos.botaoTexto}>Salvar cartão</Text>
      </Pressable>

      {aviso !== '' && <Text style={estilos.aviso}>{aviso}</Text>}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 20 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  vazio: { color: '#888', fontSize: 16 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  rotulo: { fontSize: 14, fontWeight: '600', marginTop: 16, marginBottom: 6 },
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
  campo: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#000',
    backgroundColor: '#fff',
  },
  campoGrande: { minHeight: 90, textAlignVertical: 'top' },
  botao: {
    backgroundColor: '#5b4bdb',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  botaoTexto: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  aviso: { marginTop: 12, textAlign: 'center', color: '#3a9d5d', fontWeight: '600' },
});