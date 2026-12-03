import { Stack } from 'expo-router';
//import { SQLiteProvider } from 'expo-sqlite';
import { iniciarBanco } from '@/db/database';
import { cores } from '@/tema';

import { Suspense } from "react";
import { ActivityIndicator } from "react-native";
import { SQLiteProvider, type SQLiteDatabase } from "expo-sqlite";

export default function RootLayout() {
  console.log("LAYOUT RAIZ CARREGADO");
  return (
    <Suspense fallback={<ActivityIndicator />}>
      <SQLiteProvider databaseName="flashcards.db" onInit={iniciarBanco} useSuspense>
        {<Stack
        screenOptions={{
          headerTintColor: cores.azul,
          headerStyle: { backgroundColor: cores.fundo },
          headerShadowVisible: false,
          headerTitle: '',
          headerBackTitle: 'Voltar',
          contentStyle: { backgroundColor: cores.fundo },
        }}   
      />}

      </SQLiteProvider>
    </Suspense>
  );
}



