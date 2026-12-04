import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

type Gradiente = readonly [string, string, ...string[]];

type Props = {
  titulo: string;
  subtitulo: string;
  icone: keyof typeof Ionicons.glyphMap;
  gradiente: Gradiente;
  onPress: () => void;
  largo?: boolean;
};

export default function ItemMenu({
  titulo,
  subtitulo,
  icone,
  gradiente,
  onPress,
  largo,
}: Props) {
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

const estilos = StyleSheet.create({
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
});