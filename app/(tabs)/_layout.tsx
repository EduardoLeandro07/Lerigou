import { Ionicons } from '@expo/vector-icons';
import { COLORS } from 'cade/constants/themes'; // Ajuste o caminho se necessário
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Remove o cabeçalho padrão (Instagram style)
        tabBarShowLabel: false, // Remove os textos (Instagram style)
        
        // Estilização da Barra
        tabBarStyle: {
          backgroundColor: '#0d0d0d', // Fundo quase preto (Instagram Dark)
          borderTopWidth: 0, // Sem borda superior feia
          height: Platform.OS === 'ios' ? 85 : 60, // Altura ajustada
          paddingBottom: Platform.OS === 'ios' ? 25 : 10,
          elevation: 0, // Remove sombra no Android
        },
        tabBarActiveTintColor: COLORS.primary, // Cor do ícone ativo (Rosa/Tema)
        tabBarInactiveTintColor: '#666', // Cor do ícone inativo (Cinza)
      }}
    >
      {/* 1. Página Principal (Feed) */}
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={26} color={color} />
          ),
        }}
      />

      {/* 2. Reels (Vídeos) */}
      <Tabs.Screen
        name="videos"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "videocam" : "videocam-outline"} size={28} color={color} />
          ),
        }}
      />

      {/* 3. Músicas */}
      <Tabs.Screen
        name="music"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "musical-notes" : "musical-notes-outline"} size={26} color={color} />
          ),
        }}
      />

      {/* 4. Descobrimento (Jogos) */}
      <Tabs.Screen
        name="explore"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "planet" : "planet-outline"} size={26} color={color} />
          ),
        }}
      />

      {/* 5. Perfil (Dados do Usuário) */}
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "person" : "person-outline"} size={26} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}