import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useRef, useState } from 'react';
import { Animated, Easing, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Instruções mapeadas de 1 a 18
const INSTRUCTIONS: { [key: number]: { title: string; action: string; icon: any } } = {
  1: { title: "Início Rápido", action: "Dê um selinho no parceiro.", icon: "heart-outline" },
  2: { title: "Dupla Dinâmica", action: "Escolha um apelido carinhoso novo para o outro e mude o cntt do zap.", icon: "people" },
  3: { title: "Raridade Total!", action: "O parceiro deve realizar 3 desejos seus hoje.", icon: "trophy" },
  4: { title: "Massagem nos Pés", action: "Você ganhou 5 minutos de massagem relaxante.", icon: "footsteps" },
  5: { title: "Dancinha TikTok", action: "Gravem um vídeo curto dançando ou fazendo uma trend.", icon: "videocam" },
  6: { title: "Verdade Oculta", action: "Revele algo que você comprou e não contou o preço real.", icon: "cash" },
  7: { title: "Sorte Grande", action: "O outro tem que preparar um lanche para você agora.", icon: "pizza" },
  8: { title: "Olho no Olho", action: "Fiquem 1 minuto em silêncio se olhando fixamente.", icon: "eye" },
  9: { title: "Beijo de Cinema", action: "Dê um beijo digno de Oscar no seu parceiro.", icon: "heart" },
  10: { title: "Elogio Sincero", action: "Diga 3 características que você mais admira no outro.", icon: "star" },
  11: { title: "Mico Animal", action: "Imite um macaco por 30 segundos sem rir.", icon: "paw" },
  12: { title: "Telefone Liberado", action: "Mostre a última foto da sua galeria para o parceiro.", icon: "images" },
  13: { title: "Abraço de Urso", action: "Fiquem abraçados por 2 minutos inteiros.", icon: "body" },
  14: { title: "Cante um Trecho", action: "Cante o refrão de uma música que vocês gostem.", icon: "musical-notes" },
  15: { title: "Massagem Facial", action: "Faça um carinho relaxante no rosto do outro.", icon: "happy" },
  16: { title: "Desafio do Stories", action: "Poste uma foto do parceiro com um emoji de coração.", icon: "camera" },
  17: { title: "Vale-Presente", action: "Você deve um presente de até R$ 50 para o outro.", icon: "gift" },
  18: { title: "O Triunfo Máximo!", action: "Inverta os papéis: o parceiro é seu 'servo' por 15 min.", icon: "flame" },
};

export default function GameDice() {
  const router = useRouter();
  const [numDice, setNumDice] = useState(2); // Padrão: 2 dados
  const [dice, setDice] = useState([1, 1, 1]);
  const [isRolling, setIsRolling] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // Calcula a soma apenas dos dados ativos
  const currentSum = dice.slice(0, numDice).reduce((a, b) => a + b, 0);

  const rollDice = () => {
    if (isRolling) return;
    setIsRolling(true);
    setModalVisible(false);

    const rollingInterval = setInterval(() => {
      setDice([
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1
      ]);
    }, 80);

    Animated.parallel([
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 15, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -15, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 15, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
      ]),
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1200,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true
      })
    ]).start(() => {
      clearInterval(rollingInterval);
      
      const finalDice = Array(3).fill(0).map(() => Math.floor(Math.random() * 6) + 1);
      setDice(finalDice);
      
      rotateAnim.setValue(0);

      setTimeout(() => {
        setIsRolling(false);
        setModalVisible(true);
      }, 700);
    });
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  const currentInstruction = INSTRUCTIONS[currentSum];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient colors={['#0F0F0F', '#1A1A1A']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="chevron-back" size={28} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>GameDice</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* SELETOR DE DADOS */}
          <View style={styles.selectorContainer}>
            <Text style={styles.selectorLabel}>QUANTOS DADOS?</Text>
            <View style={styles.buttonsRow}>
              {[1, 2, 3].map((n) => (
                <TouchableOpacity 
                  key={n} 
                  onPress={() => !isRolling && setNumDice(n)}
                  style={[styles.selectorButton, numDice === n && styles.selectorButtonActive]}
                >
                  <Text style={[styles.selectorButtonText, numDice === n && styles.selectorButtonTextActive]}>
                    {n}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.content}>
            <View style={styles.infoContainer}>
              <Text style={styles.sumText}>SOMA DOS RESULTADOS</Text>
              <Text style={[styles.sumValue, isRolling && { color: '#FFF' }]}>
                {currentSum}
              </Text>
            </View>
            
            <View style={styles.diceContainer}>
              <Animated.View style={{ 
                transform: [{ translateX: shakeAnim }, { rotate: spin }] 
              }}>
                <View style={styles.dicePlate}>
                   {dice.slice(0, numDice).map((value, index) => (
                     <View key={index} style={styles.die}>
                        <Ionicons name={'dice' as any} size={numDice === 3 ? 65 : 80} color="#FFD700" />
                     </View>
                   ))}
                </View>
              </Animated.View>
            </View>

            <TouchableOpacity 
              activeOpacity={0.7}
              disabled={isRolling} 
              onPress={rollDice} 
              style={[styles.rollButton, isRolling && styles.disabledButton]}
            >
              <Text style={styles.rollButtonText}>
                {isRolling ? 'SORTEANDO...' : `LANÇAR ${numDice} ${numDice === 1 ? 'DADO' : 'DADOS'}`}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Modal de Instrução */}
          <Modal visible={modalVisible} transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.instructionCard}>
                <View style={styles.iconCircle}>
                  <Ionicons name={currentInstruction?.icon} size={40} color="#121212" />
                </View>
                <Text style={styles.modalSum}>SOMA: {currentSum}</Text>
                <Text style={styles.modalTitle}>{currentInstruction?.title}</Text>
                <View style={styles.actionBox}>
                  <Text style={styles.modalAction}>{currentInstruction?.action}</Text>
                </View>
                <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
                  <Text style={styles.closeButtonText}>FEITO!</Text>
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 10 },
  backButton: { width: 45, height: 45, borderRadius: 22.5, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  
  // Estilos do Seletor
  selectorContainer: { alignItems: 'center', marginVertical: 10 },
  selectorLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 10 },
  buttonsRow: { flexDirection: 'row', gap: 15 },
  selectorButton: { width: 50, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  selectorButtonActive: { backgroundColor: '#FFD700', borderColor: '#FFD700' },
  selectorButtonText: { color: '#FFF', fontWeight: 'bold' },
  selectorButtonTextActive: { color: '#121212' },

  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  infoContainer: { alignItems: 'center', marginBottom: 20 },
  sumText: { color: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 'bold', letterSpacing: 2 },
  sumValue: { color: '#FFD700', fontSize: 80, fontWeight: '900' },
  
  diceContainer: { height: 180, justifyContent: 'center' },
  dicePlate: { flexDirection: 'row', gap: 12, backgroundColor: 'rgba(255,255,255,0.03)', padding: 20, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  die: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, padding: 4 },
  
  rollButton: { marginTop: 40, backgroundColor: '#FFD700', paddingHorizontal: 50, paddingVertical: 20, borderRadius: 40, width: '80%', alignItems: 'center' },
  disabledButton: { backgroundColor: '#444' },
  rollButtonText: { color: '#121212', fontWeight: '900', fontSize: 16 },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center', alignItems: 'center' },
  instructionCard: { width: '88%', backgroundColor: '#1A1A1A', borderRadius: 40, padding: 25, alignItems: 'center', borderWidth: 1.5, borderColor: '#FFD700' },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#FFD700', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  modalSum: { color: '#FFD700', fontSize: 12, fontWeight: '900', letterSpacing: 2, marginBottom: 5 },
  modalTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
  actionBox: { backgroundColor: 'rgba(255,255,255,0.04)', width: '100%', padding: 20, borderRadius: 20, marginVertical: 20 },
  modalAction: { color: '#EEE', fontSize: 18, textAlign: 'center', lineHeight: 26 },
  closeButton: { backgroundColor: '#FFD700', width: '100%', paddingVertical: 18, borderRadius: 20, alignItems: 'center' },
  closeButtonText: { color: '#121212', fontWeight: 'bold', fontSize: 15 }
});