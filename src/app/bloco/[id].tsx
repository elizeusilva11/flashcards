import { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Item from '@/components/itemMenu';
import { buscarBlocoComResumo, type BlocoResumo } from '@/db/biblioteca';
import { cores, gradientes } from '@/tema';

const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : p}`;

export default function PainelDoBloco() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [bloco, setBloco] = useState<BlocoResumo | null>(null);

  useFocusEffect(
    useCallback(() => {
      buscarBlocoComResumo(db, Number(id)).then(setBloco);
    }, [db, id])
  );

  if (!bloco) return null;

  const params = { blocoId: String(bloco.id) };
  const revisar =
    bloco.pendentes === 0
      ? 'Nenhum card para revisar hoje'
      : `${plural(bloco.pendentes, 'card', 'cards')} para revisar hoje`;

  return (
    <ScrollView contentContainerStyle={estilos.corpo}>
      <Text style={estilos.titulo}>{bloco.nome}</Text>
      <Text style={estilos.subtitulo}>
        {plural(bloco.total_cards, 'card', 'cards')} · {plural(bloco.total_notas, 'nota', 'notas')}
      </Text>

      <View style={estilos.espaco}>
        <Item
          largo
          titulo="Revisar este bloco"
          subtitulo={revisar}
          icone="school"
          gradiente={gradientes.estudar}
          onPress={() => router.push({ pathname: '/estudar', params })}
        />
      </View>
      <View style={estilos.espaco}>
        <Item
          largo
          titulo="Novo cartão"
          subtitulo="Adicione cards a este bloco"
          icone="add-circle"
          gradiente={gradientes.cartao}
          onPress={() => router.push({ pathname: '/novo-cartao', params })}
        />
      </View>
      <View style={estilos.espaco}>
        <Item
          largo
          titulo="Cards do bloco"
          subtitulo="Veja, edite e exclua"
          icone="folder-open"
          gradiente={gradientes.gerenciar}
          onPress={() => router.push({ pathname: '/gerenciar', params })}
        />
      </View>
      <View style={estilos.espaco}>
        <Item
          largo
          titulo="Notas do bloco"
          subtitulo="Crie e edite suas anotações"
          icone="document-text"
          gradiente={gradientes.notas}
          onPress={() => router.push({ pathname: '/notas', params })}
        />
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  corpo: { padding: 20, paddingTop: 8 },
  titulo: { fontSize: 30, fontWeight: '800', color: cores.texto },
  subtitulo: { fontSize: 15, color: cores.textoSuave, marginTop: 4, marginBottom: 20 },
  espaco: { marginBottom: 12 },
});