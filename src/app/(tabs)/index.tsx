import { useCallback, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { resumoInicio } from '@/db/cards';
import { APP_NOME, cores, gradientes } from '@/tema';

type Gradiente = readonly [string, string, ...string[]];

type ItemProps = {
  titulo: string;
  subtitulo: string;
  icone: keyof typeof Ionicons.glyphMap;
  gradiente: Gradiente;
  onPress: () => void;
  largo?: boolean;
};

function Item({ titulo, subtitulo, icone, gradiente, onPress, largo }: ItemProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${titulo}. ${subtitulo}`}
      style={({ pressed }) => ({
        width: largo ? '100%' : '48%',
        opacity: pressed ? 0.85 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}
    >
      <LinearGradient
        colors={gradiente}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={estilos.item}
      >
        <View style={estilos.itemIcone}>
          <Ionicons name={icone} size={24} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={estilos.itemTitulo}>{titulo}</Text>
          <Text style={estilos.itemSub}>{subtitulo}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#fff" />
      </LinearGradient>
    </Pressable>
  );
}

export default function Inicio() {
  const db = useSQLiteContext();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [resumo, setResumo] = useState({ blocos: 0, paraRevisar: 0 });

  useFocusEffect(
    useCallback(() => {
      resumoInicio(db).then(setResumo);
    }, [db])
  );

  const subtitulo =
    resumo.blocos === 0
      ? 'Nenhum bloco aqui ainda.'
      : resumo.paraRevisar > 0
      ? `${resumo.paraRevisar} card(s) para revisar hoje`
      : 'Tudo em dia por hoje!';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: cores.fundo }}
      contentContainerStyle={{ paddingBottom: 24 }}
    >
      <LinearGradient
        colors={gradientes.cabecalho}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[estilos.cabecalho, { paddingTop: insets.top + 16 }]}
      >
        <View style={estilos.logo}>
          <Ionicons name="bulb" size={32} color={cores.amarelo} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={estilos.nome}>
            {APP_NOME.slice(0, 4)}
            <Text style={{ color: cores.amarelo }}>{APP_NOME.slice(4)}</Text>
          </Text>
          <Text style={estilos.slogan}>Estude de forma inteligente!</Text>
        </View>
        <Pressable
          style={estilos.botaoTopo}
          onPress={() => router.navigate('/tabs/configuraçoes')}
          accessibilityLabel="Configurações"
        >
          <Ionicons name="settings" size={20} color="#fff" />
        </Pressable>
        <Pressable
          style={estilos.botaoTopo}
          onPress={() => router.navigate('/tabs/estatisticas')}
          accessibilityLabel="Estatísticas"
        >
          <Ionicons name="stats-chart" size={20} color="#fff" />
        </Pressable>
      </LinearGradient>

      <View style={estilos.corpo}>
        <View style={estilos.tituloLinha}>
          <Ionicons name="home" size={28} color={cores.azul} />
          <Text style={estilos.titulo}>Início</Text>
        </View>
        <Text style={estilos.ola}>Olá, Estudante! 👋</Text>
        <Text style={estilos.subtitulo}>{subtitulo}</Text>

        <View style={estilos.grade}>
          <Item
            titulo="Estudar"
            subtitulo="Comece a revisar seus cartões"
            icone="school"
            gradiente={gradientes.estudar}
            onPress={() => router.push('/estudar')}
          />
          <Item
            titulo="Novo cartão"
            subtitulo="Crie seus próprios flashcards"
            icone="add-circle"
            gradiente={gradientes.cartao}
            onPress={() => router.push('/novo-cartao')}
          />
          <Item
            titulo="Novo bloco"
            subtitulo="Organize seus estudos por temas"
            icone="albums"
            gradiente={gradientes.bloco}
            onPress={() => router.push('/novo-bloco')}
          />
          <Item
            titulo="Gerenciar cartões"
            subtitulo="Edite, organize e exclua"
            icone="folder-open"
            gradiente={gradientes.gerenciar}
            onPress={() => router.push('/gerenciar')}
          />
        </View>

        <View style={{ marginTop: 12 }}>
          <Item
            largo
            titulo="Notas"
            subtitulo="Escreva e organize suas anotações"
            icone="document-text"
            gradiente={gradientes.notas}
            onPress={() => router.push('/notas')}
          />
        </View>

        <View style={estilos.banner}>
          <Text style={{ fontSize: 40 }}>🏆</Text>
          <View style={{ flex: 1 }}>
            <Text style={estilos.bannerTitulo}>Você consegue!</Text>
            <Text style={estilos.bannerTexto}>Pequenos estudos, grandes conquistas.</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nome: { fontSize: 30, fontWeight: '800', color: '#fff', letterSpacing: 1 },
  slogan: { fontSize: 13, color: '#e6e8ff', fontStyle: 'italic' },
  botaoTopo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  corpo: { padding: 20 },
  tituloLinha: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titulo: { fontSize: 32, fontWeight: '800', color: cores.texto },
  ola: { fontSize: 20, fontWeight: '700', color: cores.texto, marginTop: 12 },
  subtitulo: { fontSize: 16, color: cores.textoSuave, marginTop: 4, marginBottom: 20 },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    minHeight: 96,
    borderRadius: 20,
    elevation: 3,
  },
  itemIcone: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitulo: { fontSize: 15, fontWeight: '800', color: '#fff' },
  itemSub: { fontSize: 12, color: '#fff', opacity: 0.9, marginTop: 2 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#e9e7fb',
    borderRadius: 20,
    padding: 16,
    marginTop: 20,
  },
  bannerTitulo: { fontSize: 20, fontWeight: '800', color: cores.texto },
  bannerTexto: { fontSize: 14, color: cores.textoSuave, marginTop: 2 },
});