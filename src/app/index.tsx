
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import NovoBloco from '@/telas/Novobloco';
import NovoCartao from '@/telas/Novocartao';
import Meuscards from '@/telas/meus_cards';

const ABAS =[
  { id: 'bloco', rotulo: 'Novo bloco' },
  { id: 'cartao', rotulo: 'Novo cartão' },
  { id: 'cards', rotulo: 'Meus cards' }

]as const;

export default function Inicio() {
  const [aba, setAba] = useState<'bloco' | 'cartao' | 'cards'>('bloco');

  return (
    <View style={{ flex: 1 }}>
      <View style={estilos.seletor}>
        {ABAS.map((a) => (
          <Pressable
            key={a.id}
            onPress={() => setAba(a.id)}
            style={[estilos.opcao, aba === a.id && estilos.opcaoAtiva]}
          >
            <Text style={[estilos.opcaoTexto, aba === a.id && { color: '#fff' }]}>
              {a.rotulo}
            </Text>
          </Pressable>
        ))}
      </View>
      {aba === 'bloco' ? <NovoBloco /> : aba === 'cartao' ? <NovoCartao /> : <Meuscards />}
      {aba === 'cartao' && <NovoCartao />}
      {aba === 'cards' && <Meuscards />}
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