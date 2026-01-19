import AsyncStorage from '@react-native-async-storage/async-storage'; // Importe o AsyncStorage
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Importe suas constantes e componentes
import { COLORS, GRADIENTS } from 'cade/constants/themes';
import { SpinningVinyl } from '../components/SpinningVinyl';

const { width } = Dimensions.get('window');
const VINYL_SIZE = width * 0.75;

export default function WelcomeScreen() {
  const router = useRouter();
  
  // Estado para controlar se estamos verificando o login
  const [checkingLogin, setCheckingLogin] = useState(true);

  // Assim que a tela monta, verificamos se ela já tem cadastro
  useEffect(() => {
    checkUserStatus();
  }, []);

  const checkUserStatus = async () => {
    try {
      const userJson = await AsyncStorage.getItem('@user_profile');
      
      if (userJson) {
        // SE JÁ TIVER USUÁRIO: Vai direto para a Home e não mostra essa tela
        router.replace('./(tabs)')
      } else {
        // SE NÃO TIVER: Para o carregamento e mostra a tela de boas-vindas abaixo
        setCheckingLogin(false);
      }
    } catch (e) {
      // Em caso de erro, libera o acesso para o cadastro
      setCheckingLogin(false);
    }
  };

  // Enquanto verifica, mostramos apenas um spinner no fundo escuro
  if (checkingLogin) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // --- SE NÃO TIVER LOGADO, MOSTRA A TELA ABAIXO (O Código que você enviou) ---

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      {/* Área Central - O Disco Giratório Componentizado */}
      <View style={styles.vinylContainer}>
        <SpinningVinyl 
          source={require('cade/assets/imagesLocal/entrada.png')} 
          size={VINYL_SIZE}
          onPress={undefined}
          rotate={true} 
        />
      </View>

      {/* Textos de Boas-vindas */}
      <View style={styles.textContainer}>
        <Text style={styles.title}>Nossos Momentos</Text>
        <Text style={styles.subtitle}>
          Uma coleção privada dos nossos melhores momentos, fotos e as músicas que marcaram.
        </Text>
        <Text style={styles.giftNote}>Um presente especial para você.</Text>
      </View>

      {/* Botão de Ação Principal */}
      <TouchableOpacity 
        style={styles.buttonContainer} 
        activeOpacity={0.8} 
        onPress={() => router.push('/signup')}
      >
        <LinearGradient
          colors={GRADIENTS.primary as any}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.gradientButton}
        >
          <Text style={styles.buttonText}>ABRIR O PRESENTE</Text>
        </LinearGradient>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'space-between', // Mantém o layout original
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  vinylContainer: {
    marginTop: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  giftNote: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  buttonContainer: {
    width: '100%',
    marginTop: 30,
  },
  gradientButton: {
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
});