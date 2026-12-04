import { Color, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { cores } from '@/tema';
import { type ComponentProps } from 'react';
import { type ColorValue } from 'react-native';


function TabBarIcon({
  style,
  ...rest
}: ComponentProps<typeof Ionicons>) {
  return <Ionicons size={28} style={[{ marginBottom: -3 }, style]} {...rest} />;
}


type NomeIcone = ComponentProps<typeof Ionicons>['name'];

const icone =
  (name: NomeIcone) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} size={size} cor={color} />
  );

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.azul,
        tabBarInactiveTintColor: cores.cinza,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início',tabBarIcon: icone('home') }} />
      <Tabs.Screen name="biblioteca" options={{ title: 'Biblioteca', tabBarIcon: icone('library') }} />
      <Tabs.Screen name="estatisticas" options={{ title: 'Estatísticas', tabBarIcon: icone('stats-chart') }} />
      <Tabs.Screen name="configuracoes" options={{ title: 'Configurações', tabBarIcon: icone('settings') }} />
      <Tabs.Screen name="sobre" options={{ title: 'Sobre', tabBarIcon: icone('information-circle') }} />
    </Tabs>
  );
}