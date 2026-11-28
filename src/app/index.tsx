
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import NovoBloco from '@/telas/Novobloco';
import NovoCartao from '@/telas/Novocartao';

export default function Inicio() {
  const [aba, setAba] = useState<'bloco' | 'cartao'>('bloco');

  return (
    <View style={{ flex: 1 }}>
      <View style={estilos.seletor}>
        {(['bloco', 'cartao'] as const).map((a) => (
          <Pressable
            key={a}
            onPress={() => setAba(a)}
            style={[estilos.opcao, aba === a && estilos.opcaoAtiva]}
          >
            <Text style={[estilos.opcaoTexto, aba === a && { color: '#fff' }]}>
              {a === 'bloco' ? 'Novo bloco' : 'Novo cartão'}
            </Text>
          </Pressable>
        ))}
      </View>
      {aba === 'bloco' ? <NovoBloco /> : <NovoCartao />}
    </View>
  );
}

const estilos = StyleSheet.create({
  seletor: { flexDirection: 'row', gap: 8, padding: 12, paddingTop: 50 },
  opcao: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#ece9fb',
  },
  opcaoAtiva: { backgroundColor: '#5b4bdb' },
  opcaoTexto: { color: '#5b4bdb', fontWeight: 'bold' },
});