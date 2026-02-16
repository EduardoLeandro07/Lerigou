import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// --- CONFIGURAÇÕES DO SORTEIO ---
const GENRES = [
  { name: 'Terror', weight: 3, icon: 'skull-outline' },
  { name: 'Ficção', weight: 1, icon: 'rocket-outline' },
  { name: 'Romance', weight: 1, icon: 'heart-outline' },
  { name: 'Suspense', weight: 2, icon: 'eye-outline' },
  { name: 'Comédia', weight: 1, icon: 'happy-outline' },
];

const PLATFORMS = [
  { name: 'Netflix', color: '#E50914' },
  { name: 'HBO Max', color: '#5822B4' },
  { name: 'Prime Video', color: '#00A8E1' },
  { name: 'Globo Play', color: '#FB0334' },
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const { width } = Dimensions.get('window');

export default function MovieRoulette() {
  const router = useRouter();
  const [isSpinning, setIsSpinning] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [result, setResult] = useState({ genre: '', letter: '', platform: '', icon: '' });

  // Animação de rotação e escala
  const spinAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const generateResult = () => {
    // 1. Sorteio do Gênero com Peso
    const weightedPool: any[] = [];
    GENRES.forEach(g => {
      for (let i = 0; i < g.weight; i++) weightedPool.push(g);
    });
    const selectedGenre = weightedPool[Math.floor(Math.random() * weightedPool.length)];

    // 2. Sorteio da Letra
    const selectedLetter = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];

    // 3. Sorteio da Plataforma
    const selectedPlatform = PLATFORMS[Math.floor(Math.random() * PLATFORMS.length)];

    return {
      genre: selectedGenre.name,
      icon: selectedGenre.icon,
      letter: selectedLetter,
      platform: selectedPlatform.name,
    };
  };

  const startSpin = () => {
    setIsSpinning(true);

    // Sequência de animação
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.9, duration: 100, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.bezier(0.15, 0, 0, 1),
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, { toValue: 1.1, friction: 4, useNativeDriver: true }),
      ]),
    ]).start(() => {
      const finalResult = generateResult();
      setResult(finalResult);
      setModalVisible(true);
      setIsSpinning(false);
      spinAnim.setValue(0);
      scaleAnim.setValue(1);
    });
  };

  const rotation = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '1080deg'], // Gira 3 vezes
  });

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="chevron-back" size={28} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Roleta do Filme</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.content}>
            <Text style={styles.instruction}>
              {isSpinning ? 'Sorteando o destino...' : 'Pressione o botão para decidir'}
            </Text>

            <Animated.View style={[styles.rouletteContainer, { transform: [{ rotate: rotation }, { scale: scaleAnim }] }]}>
              <LinearGradient colors={['#e94560', '#950740']} style={styles.rouletteCircle}>
                <Ionicons name={isSpinning ? "sync-outline" : "film-outline"} size={80} color="#FFF" />
              </LinearGradient>
            </Animated.View>

            <TouchableOpacity 
              disabled={isSpinning} 
              onPress={startSpin} 
              style={[styles.spinButton, isSpinning && { opacity: 0.6 }]}
            >
              <Text style={styles.spinButtonText}>{isSpinning ? 'GIRANDO...' : 'GIRAR ROLETA'}</Text>
            </TouchableOpacity>
          </View>

          {/* Modal de Resultado */}
          <Modal animationType="fade" transparent visible={modalVisible}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Ionicons name="sparkles" size={40} color="#e94560" />
                <Text style={styles.modalTitle}>O escolhido foi:</Text>
                
                <View style={styles.resultCard}>
                  <View style={styles.resultItem}>
                    <Ionicons name={result.icon as any} size={30} color="#e94560" />
                    <Text style={styles.resultText}>{result.genre}</Text>
                  </View>
                  
                  <View style={styles.divider} />

                  <View style={styles.resultItem}>
                    <Text style={styles.letterLabel}>Começando com</Text>
                    <Text style={styles.letterValue}>{result.letter}</Text>
                  </View>

                  <View style={styles.divider} />

                  <View style={styles.resultItem}>
                    <Text style={styles.platformLabel}>Na plataforma</Text>
                    <Text style={styles.platformValue}>{result.platform}</Text>
                  </View>
                </View>

                <TouchableOpacity 
                  style={styles.closeButton} 
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.closeButtonText}>Boa sessâo para noizes! 🍿</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  backButton: { width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  instruction: { color: 'rgba(255,255,255,0.7)', fontSize: 16, marginBottom: 40, textAlign: 'center' },
  rouletteContainer: { marginBottom: 50 },
  rouletteCircle: { 
    width: 200, 
    height: 200, 
    borderRadius: 100, 
    justifyContent: 'center', 
    alignItems: 'center',
    borderWidth: 8,
    borderColor: 'rgba(255,255,255,0.2)',
    elevation: 20,
    shadowColor: '#e94560',
    shadowOpacity: 0.5,
    shadowRadius: 15,
  },
  spinButton: { 
    backgroundColor: '#e94560', 
    paddingHorizontal: 40, 
    paddingVertical: 18, 
    borderRadius: 30,
    elevation: 5 
  },
  spinButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 18, letterSpacing: 1 },
  
  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: '#1a1a2e', borderRadius: 30, padding: 25, alignItems: 'center', borderWidth: 1, borderColor: '#e94560' },
  modalTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginVertical: 15 },
  resultCard: { width: '100%', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 20, marginVertical: 10 },
  resultItem: { alignItems: 'center', marginVertical: 10 },
  resultText: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginTop: 5 },
  divider: { height: 1, backgroundColor: 'rgba(233, 69, 96, 0.3)', width: '60%', alignSelf: 'center', marginVertical: 10 },
  letterLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 14 },
  letterValue: { color: '#e94560', fontSize: 40, fontWeight: 'bold' },
  platformLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 14 },
  platformValue: { color: '#FFF', fontSize: 20, fontWeight: '600', marginTop: 5 },
  closeButton: { marginTop: 25, backgroundColor: '#e94560', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 20 },
  closeButtonText: { color: '#FFF', fontWeight: 'bold' }
});