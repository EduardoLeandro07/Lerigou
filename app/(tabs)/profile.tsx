import AsyncStorage from '@react-native-async-storage/async-storage';
import { SpinningVinyl } from 'cade/components/SpinningVinyl';
import { COLORS } from 'cade/constants/themes';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    BackHandler, // Aviso nativo do Android
    Platform,
    StyleSheet,
    Text, // Controle do Botão Voltar
    ToastAndroid,
    View
} from 'react-native';

export default function HomeScreen() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Referência para guardar o tempo do último clique no botão voltar
  const lastBackPress = useRef(0);

  useEffect(() => {
    loadUserData();

    // --- LÓGICA DO BOTÃO VOLTAR ---
    const backAction = () => {
      const now = Date.now();
      const DOUBLE_PRESS_DELAY = 2000; // 2 segundos

      // Se o tempo entre o clique atual e o último for menor que 2s, sai do app
      if (now - lastBackPress.current < DOUBLE_PRESS_DELAY) {
        BackHandler.exitApp();
        return true; // Impede o comportamento padrão
      }

      // Se for o primeiro clique
      lastBackPress.current = now;
      
      // Mostra o aviso nativo (apenas Android)
      if (Platform.OS === 'android') {
        ToastAndroid.show('Pressione voltar novamente para sair', ToastAndroid.SHORT);
      }

      return true; // Retorna true para BLOQUEAR a volta para a tela de cadastro
    };

    // Adiciona o ouvinte do evento
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    // Remove o ouvinte quando a tela for desmontada
    return () => backHandler.remove();
  }, []);

  const loadUserData = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('@user_profile');
      if (jsonValue != null) {
        setUser(JSON.parse(jsonValue));
      }
    } catch(e) {
      console.error("Erro ao carregar perfil", e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {user ? (
        <>
          <View style={styles.content}>
            <Text style={styles.greeting}>Bem-vinda de volta,</Text>
            <Text style={styles.name}>{user.name}</Text>
            
            <View style={styles.avatarContainer}>
               <SpinningVinyl 
                  source={{ uri: user.image }} 
                  size={200} 
                  rotate={false} // Parado, apenas exibição
                  onPress={undefined}
               />
            </View>

            <Text style={styles.infoText}>Idade: {user.age} anos</Text>
            <Text style={styles.infoText}>Status: Namorada do Leandro (VIP)</Text>
          </View>
        </>
      ) : (
        <Text style={styles.text}>Nenhum usuário encontrado.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
  },
  greeting: {
    color: COLORS.textSecondary,
    fontSize: 18,
    marginBottom: 5,
  },
  name: {
    color: COLORS.primary,
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 40,
    textTransform: 'capitalize',
  },
  avatarContainer: {
    marginBottom: 40,
  },
  infoText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    marginTop: 10,
    opacity: 0.8,
  },
  text: {
    color: COLORS.textPrimary,
  }
});