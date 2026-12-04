import { useCallback, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import {
  listarCardsParaRevisar,
  registrarRevisao,
  type Card,
} from '@/db/cards';
import type { Resposta } from '@/services/revisao';

const BOTOES: { resposta: Resposta; rotulo: string; cor: string }[] = [
  { resposta: 'errei', rotulo: 'Errei', cor: '#d64545' },
  { resposta: 'dificil', rotulo: 'Difícil', cor: '#e08a2e' },
  { resposta: 'bom', rotulo: 'Bom', cor: '#3a9d5d' },
  { resposta: 'facil', rotulo: 'Fácil', cor: '#3b7ddd' },
];

export default function Estudar() {
  const db = useSQLiteContext();
  const [fila, setFila] = useState<Card[]>([]);
  const [indice, setIndice] = useState(0);
  const [mostrarResposta, setMostrarResposta] = useState(false);
  const { blocoId } = useLocalSearchParams<{ blocoId?: string }>();
  const filtroBloco = blocoId ? Number(blocoId) : null;
  
  // Recarrega os cards toda vez que a aba ganha foco
   useFocusEffect(
      useCallback(() => {
        let ativo = true;
        (async () => {
          const lista = await listarCardsParaRevisar(db, filtroBloco);
          if (ativo) {
            setFila(lista);
            setIndice(0);
            setMostrarResposta(false);
          }
        })();
        return () => {
          ativo = false;
        };
      }, [db, filtroBloco])
    );

  async function responder(resposta: Resposta) {
    await registrarRevisao(db, fila[indice], resposta);
    setMostrarResposta(false);
    setIndice((i) => i + 1);
  }

  const card = fila[indice];

  // Nada para revisar (ou já terminou a fila)
  if (!card) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.titulo}>
          {fila.length === 0 ? 'Nada para revisar hoje' : 'Revisão concluída!'}
        </Text>
        <Text style={estilos.suave}>
          {fila.length === 0
            ? 'Crie cards ou volte amanhã.'
            : `Você revisou ${fila.length} card(s) hoje.`}
        </Text>
      </View>
    );
  }

  return (
    <View style={estilos.container}>
      <Text style={estilos.progresso}>
        {indice + 1} / {fila.length}
      </Text>

      <View style={estilos.cartao}>
        <Text style={estilos.rotulo}>PERGUNTA</Text>
        <Text style={estilos.texto}>{card.pergunta}</Text>

        {mostrarResposta && (
          <>
            <View style={estilos.divisor} />
            <Text style={estilos.rotulo}>RESPOSTA</Text>
            <Text style={estilos.texto}>{card.resposta}</Text>
          </>
        )}
      </View>

      {!mostrarResposta ? (
        <Pressable
          style={estilos.botaoPrincipal}
          onPress={() => setMostrarResposta(true)}
        >
          <Text style={estilos.botaoTexto}>Mostrar resposta</Text>
        </Pressable>
      ) : (
        <View style={estilos.linhaBotoes}>
          {BOTOES.map((b) => (
            <Pressable
              key={b.resposta}
              style={[estilos.botaoResposta, { backgroundColor: b.cor }]}
              onPress={() => responder(b.resposta)}
            >
              <Text style={estilos.botaoTexto}>{b.rotulo}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 20 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  titulo: { fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  suave: { color: '#888', marginTop: 8, textAlign: 'center' },
  progresso: { color: '#888', marginBottom: 12, textAlign: 'center' },
  cartao: {
    flex: 1,
    backgroundColor: '#f1effd',
    borderRadius: 16,
    padding: 20,
    justifyContent: 'center',
  },
  rotulo: { fontSize: 12, color: '#5b4bdb', fontWeight: 'bold', marginBottom: 6 },
  texto: { fontSize: 20, color: '#222' },
  divisor: { height: 1, backgroundColor: '#d5d0f5', marginVertical: 18 },
  botaoPrincipal: {
    backgroundColor: '#5b4bdb',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  linhaBotoes: { flexDirection: 'row', gap: 8, marginTop: 16 },
  botaoResposta: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  botaoTexto: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
});