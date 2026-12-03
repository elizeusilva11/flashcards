import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { cores } from '@/tema';

type Props = { icone: keyof typeof Ionicons.glyphMap; titulo: string; texto: string };

export default function Placeholder({ icone, titulo, texto }: Props) {
  return (
    <View style={estilos.centro}>
      <Ionicons name={icone} size={56} color={cores.azul} />
      <Text style={estilos.titulo}>{titulo}</Text>
      <Text style={estilos.texto}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: cores.texto, marginTop: 12 },
  texto: { color: cores.textoSuave, textAlign: 'center', marginTop: 8 },
});