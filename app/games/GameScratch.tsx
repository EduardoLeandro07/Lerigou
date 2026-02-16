import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Dimensions, Modal,
    PanResponder,
    StyleSheet, Text,
    TouchableOpacity, View
} from 'react-native';

const { width } = Dimensions.get('window');

// Probabilidades (Total 1.0)
const PRIZES = [
    // --- Prêmios em Dinheiro (Pix) ---
    { id: 1, label: "PIX DE R$ 0,10", color: "#B0C4DE", chance: 0.20 }, 
    { id: 2, label: "PIX DE R$ 0,50", color: "#CD7F32", chance: 0.10 }, 
    { id: 3, label: "PIX DE R$ 1,00", color: "#C0C0C0", chance: 0.05 }, 
    { id: 4, label: "PIX DE R$ 2,00", color: "#FFD700", chance: 0.05 }, 
    { id: 5, label: "PIX DE R$ 5,00", color: "#DAA520", chance: 0.03 }, 
    { id: 6, label: "PIX DE R$ 10,00", color: "#FF4500", chance: 0.01 }, 

    // --- Vales e Experiências ---
    { id: 7, label: "VALE UM BEIJO", color: "#FF69B4", chance: 0.14 },
    { id: 8, label: "VALE MASSAGEM", color: "#9b59b6", chance: 0.05 },
    { id: 9, label: "NOITE DE CINEMA", color: "#E0115F", chance: 0.02 },
    { id: 10, label: "JANTAR ESPECIAL", color: "#DC143C", chance: 0.01 }, 
    { id: 11, label: "PEDIDO MISTERIOSO", color: "#8A2BE2", chance: 0.05 },

    // --- Brindes e Diversos ---
    { id: 12, label: "UM ABRAÇO", color: "#20B2AA", chance: 0.15 },
    { id: 13, label: "BOMBOM", color: "#8B4513", chance: 0.07 },
    { id: 14, label: "VALE PASSEIO", color: "#32CD32", chance: 0.01 },
    { id: 15, label: "TENTE DE NOVO", color: "#777777", chance: 0.06 }, 
];

export default function GameScratch() {
    const router = useRouter();
    const [showRules, setShowRules] = useState(true);
    
    // --- ESTADOS VISUAIS ---
    const [canPlay, setCanPlay] = useState(false);
    const [prize, setPrize] = useState<any>(null);
    const [isFullyScratched, setIsFullyScratched] = useState(false);

    // --- REFS (MEMÓRIA PARA O SISTEMA DE TOQUE) ---
    const canPlayRef = useRef(false);
    const isFullyScratchedRef = useRef(false);
    const prizeRef = useRef<any>(null); // <--- A CORREÇÃO ESTÁ AQUI
    const progress = useRef(0);
    const scratchOpacity = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        checkLastPlay();
    }, []);

    const resetDevTest = async () => {
        await AsyncStorage.multiRemove(['@scratch_date', '@scratch_prize_id']);
        canPlayRef.current = true;
        isFullyScratchedRef.current = false;
        prizeRef.current = null;
        progress.current = 0;

        setCanPlay(true);
        setIsFullyScratched(false);
        scratchOpacity.setValue(1);
        
        generateRandomPrize();
        Alert.alert("Modo Dev", "Memória limpa! Pode testar de novo.");
    };

    const checkLastPlay = async () => {
        try {
            const savedDate = await AsyncStorage.getItem('@scratch_date');
            const savedPrizeId = await AsyncStorage.getItem('@scratch_prize_id');
            const today = new Date().toDateString();

            if (savedDate === today && savedPrizeId) {
                // --- JÁ JOGOU HOJE (Recupera o prêmio antigo) ---
                const recoveredPrize = PRIZES.find(p => p.id === parseInt(savedPrizeId));
                const finalPrize = recoveredPrize || PRIZES[0];
                
                setPrize(finalPrize);
                prizeRef.current = finalPrize; // Atualiza a Ref

                setCanPlay(false);
                canPlayRef.current = false;
                
                setIsFullyScratched(true);
                isFullyScratchedRef.current = true;
                scratchOpacity.setValue(0);
            } else {
                // --- PODE JOGAR (Gera novo prêmio) ---
                setCanPlay(true);
                canPlayRef.current = true;
                
                setIsFullyScratched(false);
                isFullyScratchedRef.current = false;
                generateRandomPrize();
            }
        } catch (e) {
            console.error("Erro storage", e);
        }
    };

    const generateRandomPrize = () => {
        const random = Math.random();
        let cumulativeChance = 0;
        for (const p of PRIZES) {
            cumulativeChance += p.chance;
            if (random < cumulativeChance) {
                setPrize(p);
                prizeRef.current = p; // <--- IMPORTANTE: Salva na Ref para o PanResponder ver
                break;
            }
        }
    };

    const completeScratch = async () => {
        // Se já completou, para aqui para não salvar 2 vezes
        if (isFullyScratchedRef.current) return;
        
        // Bloqueia imediatamente
        isFullyScratchedRef.current = true;
        setIsFullyScratched(true);
        
        Animated.timing(scratchOpacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start();

        // SALVA NO BANCO DE DADOS
        const today = new Date().toDateString();
        // Usa prizeRef.current porque o state 'prize' pode não estar acessível aqui dentro
        const currentPrize = prizeRef.current; 

        if (currentPrize) {
            try {
                await AsyncStorage.multiSet([
                    ['@scratch_date', today],
                    ['@scratch_prize_id', String(currentPrize.id)]
                ]);
                console.log("Salvo com sucesso:", currentPrize.label);
            } catch (error) {
                console.error("Erro ao salvar:", error);
            }
        }
        
        setCanPlay(false);
        canPlayRef.current = false;
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderMove: (evt, gestureState) => {
                // Verifica Refs em vez de States
                if (!canPlayRef.current || isFullyScratchedRef.current) return;

                const distance = Math.sqrt(
                    Math.pow(gestureState.dx, 2) + Math.pow(gestureState.dy, 2)
                );

                const newProgress = progress.current + (distance / 4000);
                
                if (newProgress <= 1) {
                    progress.current = newProgress;
                    scratchOpacity.setValue(1 - newProgress);
                }

                if (newProgress > 0.85) {
                    completeScratch();
                }
            },
            onPanResponderRelease: () => {
                if (!canPlayRef.current) return;
                if (progress.current > 0.5) {
                    completeScratch();
                }
            },
        })
    ).current;

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#0F0C29', '#302B63', '#24243E']} style={styles.gradient}>
                
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={28} color="#FFF" />
                    </TouchableOpacity>
                    {/* Botão de Reset para testes 
                    <TouchableOpacity onPress={resetDevTest} style={styles.debugButton}>
                        <Ionicons name="construct" size={20} color="#FFD700" />
                    </TouchableOpacity> */}
                </View>

                <View style={styles.content}>
                    <View style={styles.prizeContainer}>
                        <Text style={styles.statusText}>
                            {isFullyScratched ? "PARABÉNS! PRÊMIO REVELADO" : "USE O DEDO PARA RASPAR"}
                        </Text>

                        <View style={styles.scratchArea}>
                            {/* CAMADA DO PRÊMIO (Fundo) */}
                            <View style={[styles.prizeCard, { borderColor: prize?.color || '#333' }]}>
                                <LinearGradient colors={['#1e1e2e', '#2a2a40']} style={styles.prizeGradient}>
                                    <Ionicons name="gift" size={50} color={prize?.color} />
                                    <Text style={[styles.prizeLabel, { color: prize?.color }]}>
                                        {prize?.label}
                                    </Text>
                                    <Text style={styles.congratsText}>SEU PRÊMIO DE HOJE</Text>
                                </LinearGradient>
                            </View>

                            {/* CAMADA DE COBERTURA (Frente) */}
                            <Animated.View
                                {...panResponder.panHandlers}
                                style={[
                                    styles.cover, 
                                    { opacity: scratchOpacity },
                                    { zIndex: isFullyScratched ? -1 : 10 } 
                                ]}
                            >
                                <LinearGradient colors={['#BDBBBE', '#9D9D9D', '#7A7A7A']} style={styles.coverGradient}>
                                    <View style={styles.scratchPattern} pointerEvents="none">
                                        <Ionicons name="sparkles" size={40} color="rgba(255,255,255,0.3)" />
                                        <Text style={styles.coverText}>RASPE AQUI</Text>
                                    </View>
                                </LinearGradient>
                            </Animated.View>
                        </View>
                    </View>

                    {!canPlay && (
                        <View style={styles.alreadyPlayedBadge}>
                            <Ionicons name="lock-closed" size={20} color="#FF6B6B" />
                            <Text style={styles.alreadyPlayedText}>Volte amanhã para tentar de novo!</Text>
                        </View>
                    )}
                </View>

                <Modal visible={showRules} transparent animationType="fade">
                    <View style={styles.modalOverlay}>
                        <LinearGradient colors={['#1A1A2E', '#16213E']} style={styles.ruleCard}>
                            <View style={styles.goldBar} />
                            <View style={styles.iconCircle}>
                                <Ionicons name="ticket" size={40} color="#121212" />
                            </View>
                            <Text style={styles.ruleTitle}>RASPADINHA DA SORTE</Text>
                            <Text style={styles.ruleSubtitle}>Ganhe Pix e experiências incríveis</Text>
                            <TouchableOpacity style={styles.startButton} onPress={() => setShowRules(false)}>
                                <LinearGradient colors={['#2ecc71', '#27ae60']} style={styles.btnGradient}>
                                    <Text style={styles.startButtonText}>QUERO TENTAR!</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </LinearGradient>
                    </View>
                </Modal>

            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    gradient: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60 },
    backButton: { backgroundColor: 'rgba(255,255,255,0.08)', width: 45, height: 45, borderRadius: 22.5, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
    debugButton: { backgroundColor: 'rgba(255,215,0,0.1)', width: 45, height: 45, borderRadius: 22.5, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,215,0,0.3)' },
    content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    statusText: { color: '#FFD700', fontSize: 12, fontWeight: '900', letterSpacing: 1, marginBottom: 20 },
    prizeContainer: { alignItems: 'center' },
    scratchArea: { width: width * 0.85, height: 280, borderRadius: 20, overflow: 'hidden', elevation: 15, position: 'relative' },
    prizeCard: { flex: 1, borderWidth: 3, borderRadius: 20, backgroundColor: '#1A1A2E' },
    prizeGradient: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
    prizeLabel: { fontSize: 28, fontWeight: '900', marginVertical: 15, textAlign: 'center' },
    congratsText: { color: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 'bold', letterSpacing: 2 },
    cover: { width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 },
    coverGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scratchPattern: { alignItems: 'center' },
    coverText: { color: '#444', fontWeight: '900', marginTop: 15, fontSize: 16, letterSpacing: 2 },
    alreadyPlayedBadge: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 30, backgroundColor: 'rgba(255, 107, 107, 0.1)', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 15, borderWidth: 1, borderColor: 'rgba(255, 107, 107, 0.3)' },
    alreadyPlayedText: { color: '#FF6B6B', fontWeight: 'bold', fontSize: 13 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
    ruleCard: { width: '85%', borderRadius: 25, padding: 25, alignItems: 'center', backgroundColor: '#1A1A2E', borderWidth: 1, borderColor: '#333' },
    goldBar: { width: 50, height: 4, backgroundColor: '#FFD700', borderRadius: 2, marginBottom: 20 },
    iconCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#FFD700', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
    ruleTitle: { color: '#FFF', fontSize: 20, fontWeight: '900', letterSpacing: 1 },
    ruleSubtitle: { color: '#AAA', fontSize: 13, marginBottom: 20 },
    startButton: { width: '100%', height: 55, borderRadius: 12, overflow: 'hidden' },
    btnGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    startButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 }
});