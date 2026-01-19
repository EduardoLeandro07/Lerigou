import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          // 1. Remove o cabeçalho padrão (aquele com o título da tela)
          headerShown: false, 
          // 2. Define a cor de fundo do container para evitar "piscas" brancos na transição
          contentStyle: { backgroundColor: '#0D0D0D' },
          // 3. Define uma animação padrão suave (fade)
          animation: 'fade', 
        }}
      >
        {/* Tela Inicial (Index) */}
        <Stack.Screen name="index" />

        {/* Tela de Cadastro (Signup) 
            Aqui personalizamos para ela subir de baixo para cima, 
            dando a sensação de abrir uma ficha */}
        <Stack.Screen 
          name="signup" 
          options={{ 
            animation: 'slide_from_bottom', // Efeito elegante de "subir"
            presentation: 'modal', // (Opcional) Faz parecer uma folha sobreposta
            gestureEnabled: true, // Permite arrastar para baixo para fechar
          }} 
        />
      </Stack>
    </>
  );
}