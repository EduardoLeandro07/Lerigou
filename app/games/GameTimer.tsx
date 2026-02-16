import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// 1. AJUSTE SUA DATA AQUI
const START_DATE = new Date(2024, 2, 10, 20, 35, 54); 

// 2. MENSAGENS ALEATÓRIAS
const MESSAGES = [
    "Você é a melhor coisa que já me aconteceu! ❤️",
    "Cada dia ao seu lado é um presente novo. 🎉",
    "Obrigado por ser minha parceira em todas as aventuras. 🚀",
    "Meu lugar favorito no mundo é dentro do seu abraço. ✨",
    "Que a gente continue colecionando momentos lindos assim! 🥂",
    "Você faz meu coração bater mais forte! 😍",
    "Você tem o pé preto mais lindo desse mundo👣.",
    "Nosso namoro é tipo Wi-Fi forte: quando você tá longe, eu já começo a sofrer🛜",
    "Você é minha reação favorita: espontânea e cheia de energia. ⚗️",
    "Nosso amor é igual ligação covalente: forte e compartilhado. 🧪",
    "Se a vida fosse código, você seria minha função principal. 💻",
    "Com você, até bug vira feature romântica. 🐞",
    "Você é meu eclipse favorito: raro e impossível de ignorar. 🌒",
    "Se amar você fosse experimento, eu repetiria mil vezes para confirmar o resultado. 🔬",
    "Você é a única variável que eu nunca quero alterar. 📊",
    "Nosso amor é tipo energia: não se cria, não se destrói, só aumenta. ⚡",
    "Você hackeou meu coração sem nem precisar de senha. 🔐",
    "Se a gente fosse molécula, seríamos estáveis até no caos. 🧬",
    "Com você, minha vida saiu da versão beta e virou lançamento oficial. 🚀",
    "Você é meu ponto de equilíbrio no meio da entropia do mundo. 🌌",
    "Meu amor por você cresce mais rápido que cultura de bactéria em laboratório. 🧫",
    "Você é a luz que ilumina meu espectro inteiro. 🌈",
    "Se o universo está em expansão, meu amor por você também está. 🌠",
    "Você é meu backup emocional: sempre me salva quando tudo dá erro. 💾",
    "Nosso namoro tem compatibilidade 100% e zero conflito de versão. 🔄",
    "Você é a prova de que a evolução acertou em cheio. 🐾",
    "Se fosse algoritmo, escolher você seria sempre a solução ótima. 📐",
];

const { width } = Dimensions.get('window');
const BLOCK_SIZE = width / 3.6;

export default function GameTimer() {
    const router = useRouter();
    const [duration, setDuration] = useState({ years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 });
    const [isCelebration, setIsCelebration] = useState({ active: false, type: '' });
    const [modalVisible, setModalVisible] = useState(false);
    const [currentMessage, setCurrentMessage] = useState("");
    
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        const calculateTime = () => {
            const now = new Date();
            let start = new Date(START_DATE);

            if (now < start) return;

            let years = now.getFullYear() - start.getFullYear();
            let months = now.getMonth() - start.getMonth();
            let days = now.getDate() - start.getDate();
            let hours = now.getHours() - start.getHours();
            let minutes = now.getMinutes() - start.getMinutes();
            let seconds = now.getSeconds() - start.getSeconds();

            if (seconds < 0) { seconds += 60; minutes--; }
            if (minutes < 0) { minutes += 60; hours--; }
            if (hours < 0) { hours += 24; days--; }
            if (days < 0) {
                months--;
                const lastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
                days += lastMonth.getDate();
            }
            if (months < 0) { years--; months += 12; }

            setDuration({ years, months, days, hours, minutes, seconds });

            // Lógica de Celebração
            if (now.getDate() === START_DATE.getDate()) {
                if (now.getMonth() === START_DATE.getMonth() && years > 0) {
                    setIsCelebration({ active: true, type: 'year' });
                } else {
                    setIsCelebration({ active: true, type: 'month' });
                }
            } else {
                setIsCelebration({ active: false, type: '' });
            }
        };

        const timerInterval = setInterval(calculateTime, 1000);
        calculateTime();

        // Animação de pulso constante
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
            ])
        ).start();

        return () => clearInterval(timerInterval);
    }, []);

    const handlePresentPress = () => {
        const randomMsg = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
        setCurrentMessage(randomMsg);
        setModalVisible(true);
    };

    const formatNumber = (num: number) => (num < 10 ? `0${num}` : num.toString());
    
    // Cores românticas e agradáveis
    const getColors = (): readonly [string, string, ...string[]] => {
        if (isCelebration.type === 'year') return ['#F6D365', '#FDA085', '#F08080'] as const; // Dourado suave para pêssego
        if (isCelebration.type === 'month') return ['#FF9A9E', '#FAD0C4', '#FAD0C4'] as const; // Rosa suave
        return ['#FF758C', '#FF7EB3', '#FAD0C4'] as const; // Gradiente romântico padrão
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <LinearGradient colors={getColors()} style={styles.gradient}>
                <SafeAreaView style={styles.safeArea}>
                    
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                            <Ionicons name="chevron-back" size={28} color="#FFF" />
                        </TouchableOpacity>
                        <View style={styles.headerTextContainer}>
                            <Text style={styles.headerTitle}>
                                {isCelebration.active ? '✨ Dia Especial ✨' : 'Nossa Jornada'}
                            </Text>
                            <Text style={styles.headerSubtitle}>
                                {isCelebration.type === 'year' ? 'MAIS UM ANO DE AMOR' : 'CADA SEGUNDO VALE A PENA'}
                            </Text>
                        </View>
                        <View style={{ width: 40 }} />
                    </View>

                    <View style={styles.centerContainer}>
                        {isCelebration.active && (
                            <View style={styles.celebrationBadge}>
                                <Text style={styles.celebrationText}>
                                    {isCelebration.type === 'year' 
                                        ? `🎉 Feliz ${duration.years}º Aniversário de namoro! 🎉` 
                                        : `❤️ Feliz dia ${START_DATE.getDate()}! ❤️`}
                                </Text>
                            </View>
                        )}

                        {/* Blocos Superiores */}
                        <View style={styles.row}>
                            <View style={[styles.timeBlock, isCelebration.active && styles.activeBlock]}>
                                <Text style={styles.timeValue}>{formatNumber(duration.years)}</Text>
                                <Text style={styles.timeLabel}>ANOS</Text>
                            </View>
                            <View style={[styles.timeBlock, isCelebration.active && styles.activeBlock]}>
                                <Text style={styles.timeValue}>{formatNumber(duration.months)}</Text>
                                <Text style={styles.timeLabel}>MESES</Text>
                            </View>
                            <View style={[styles.timeBlock, isCelebration.active && styles.activeBlock]}>
                                <Text style={styles.timeValue}>{formatNumber(duration.days)}</Text>
                                <Text style={styles.timeLabel}>DIAS</Text>
                            </View>
                        </View>

                        {/* Ícone Central Interativo */}
                        <View style={styles.heartWrapper}>
                            <TouchableOpacity 
                                activeOpacity={0.8} 
                                onPress={handlePresentPress}
                                disabled={!isCelebration.active}
                            >
                                <Animated.View style={[styles.heartContainer, { transform: [{ scale: pulseAnim }] }]}>
                                    <Ionicons 
                                        name={isCelebration.active ? "gift" : "heart"} 
                                        size={100} 
                                        color="#FFF" 
                                    />
                                </Animated.View>
                            </TouchableOpacity>
                        </View>

                        {/* Blocos Inferiores */}
                        <View style={styles.row}>
                            <View style={styles.timeBlock}>
                                <Text style={styles.timeValue}>{formatNumber(duration.hours)}</Text>
                                <Text style={styles.timeLabel}>HORAS</Text>
                            </View>
                            <View style={styles.timeBlock}>
                                <Text style={styles.timeValue}>{formatNumber(duration.minutes)}</Text>
                                <Text style={styles.timeLabel}>MIN</Text>
                            </View>
                            <View style={styles.timeBlock}>
                                <Text style={styles.timeValue}>{formatNumber(duration.seconds)}</Text>
                                <Text style={styles.timeLabel}>SEG</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>
                            {isCelebration.active 
                                ? "Toque no presente para ler sua mensagem! 🎁" 
                                : '"E cada segundo contigo é o meu momento favorito."'}
                        </Text>
                    </View>

                    {/* Modal Romântico */}
                    <Modal
                        animationType="slide"
                        transparent={true}
                        visible={modalVisible}
                        onRequestClose={() => setModalVisible(false)}
                    >
                        <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
                            <View style={styles.modalContent}>
                                <View style={styles.modalHeader}>
                                    <Ionicons name="heart" size={24} color="#FF758C" />
                                    <Text style={styles.modalTitle}>Para Você</Text>
                                    <Ionicons name="heart" size={24} color="#FF758C" />
                                </View>
                                <Text style={styles.modalMessage}>{currentMessage}</Text>
                                <TouchableOpacity 
                                    style={styles.closeModalButton} 
                                    onPress={() => setModalVisible(false)}
                                >
                                    <Text style={styles.closeModalText}>Fechar</Text>
                                </TouchableOpacity>
                            </View>
                        </Pressable>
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
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10 },
    backButton: { width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    headerTextContainer: { alignItems: 'center' },
    headerTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
    headerSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 10, letterSpacing: 1.5, marginTop: 4 },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    row: { flexDirection: 'row', gap: 12, marginVertical: 12 },
    timeBlock: { 
        width: BLOCK_SIZE, 
        height: BLOCK_SIZE, 
        backgroundColor: 'rgba(255,255,255,0.2)', 
        borderRadius: 24, 
        justifyContent: 'center', 
        alignItems: 'center', 
        borderWidth: 1, 
        borderColor: 'rgba(255,255,255,0.4)' 
    },
    activeBlock: { backgroundColor: 'rgba(255,255,255,0.4)', borderColor: '#FFF' },
    timeValue: { color: '#FFF', fontSize: 32, fontWeight: 'bold' },
    timeLabel: { color: '#FFF', fontSize: 10, fontWeight: '600', marginTop: 2 },
    heartWrapper: { height: 180, justifyContent: 'center', alignItems: 'center', marginVertical: 10 },
    heartContainer: { 
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 8 
    },
    celebrationBadge: { 
        backgroundColor: 'rgba(255,255,255,0.3)', 
        paddingHorizontal: 24, 
        paddingVertical: 12, 
        borderRadius: 50, 
        marginBottom: 25, 
        borderWidth: 1.5, 
        borderColor: '#FFF' 
    },
    celebrationText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
    footer: { padding: 40, minHeight: 120, justifyContent: 'center' },
    footerText: { color: '#FFF', textAlign: 'center', fontStyle: 'italic', fontSize: 16, lineHeight: 24 },
    // Estilos do Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { 
        width: '85%', 
        backgroundColor: '#FFF', 
        borderRadius: 35, 
        padding: 30, 
        alignItems: 'center', 
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 10 
    },
    modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#FF758C' },
    modalMessage: { fontSize: 18, color: '#444', textAlign: 'center', lineHeight: 28, fontWeight: '500', marginBottom: 25 },
    closeModalButton: { backgroundColor: '#FF758C', paddingHorizontal: 35, paddingVertical: 12, borderRadius: 25 },
    closeModalText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});