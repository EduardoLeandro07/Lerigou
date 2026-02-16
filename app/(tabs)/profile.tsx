import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from 'cade/constants/themes';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated, // Importado para animações
  BackHandler,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  ToastAndroid, // Para cliques sem feedback visual padrão
  TouchableOpacity,
  TouchableWithoutFeedback, // Para cliques nos botões
  Vibration, // Para feedback tátil
  View
} from 'react-native';

// IMPORTANDO O COMPONENTE DE VINIL
import { SpinningVinyl } from 'cade/components/SpinningVinyl';

const { width } = Dimensions.get('window');
const VINYL_SIZE = width * 0.6; 

// Sub-componente para animar cada linha de fato individualmente
const AnimatedFactRow = ({ fact, index }: { fact: any, index: number }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handlePress = () => {
        // Feedback Tátil
        Vibration.vibrate(50);
        
        // Animação de "apertar"
        Animated.sequence([
            Animated.timing(scaleAnim, { toValue: 0.95, duration: 100, useNativeDriver: true }),
            Animated.spring(scaleAnim, { toValue: 1, friction: 3, useNativeDriver: true })
        ]).start();

        // Toast Opcional
        if (Platform.OS === 'android') {
             // Mensagens engraçadinhas aleatórias ao clicar nos dados
             const msgs = ["É verdade esse bilhete", "Confirmado pelo Inmetro", "100% Real", "Dados Oficiais"];
             ToastAndroid.show(msgs[index % msgs.length], ToastAndroid.SHORT);
        }
    };

    return (
        <TouchableWithoutFeedback onPress={handlePress}>
            <Animated.View style={[styles.factRow, { transform: [{ scale: scaleAnim }] }]}>
                <View style={styles.iconBox}>
                    <Ionicons name={fact.icon as any} size={22} color={COLORS.primary} />
                </View>
                <View style={styles.factTextContainer}>
                    <Text style={styles.factLabel}>{fact.label}</Text>
                    <Text style={styles.factValue}>{fact.value}</Text>
                </View>
            </Animated.View>
        </TouchableWithoutFeedback>
    );
};

export default function HomeScreen() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Animação do Coração (Pop-up) no Vinil
  const heartScale = useRef(new Animated.Value(0)).current;
  const heartOpacity = useRef(new Animated.Value(0)).current;

  const lastBackPress = useRef(0);

  useEffect(() => {
    loadUserData();

    const backAction = () => {
      const now = Date.now();
      if (now - lastBackPress.current < 2000) {
        BackHandler.exitApp();
        return true;
      }
      lastBackPress.current = now;
      if (Platform.OS === 'android') {
        ToastAndroid.show('Pressione voltar novamente para sair', ToastAndroid.SHORT);
      }
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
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

  // Função para animar o vinil ao clicar
  const handleVinylPress = () => {
      Vibration.vibrate(100); // Vibração mais forte
      
      // Reseta valores
      heartScale.setValue(0.5);
      heartOpacity.setValue(1);

      // Sequência de animação: Cresce -> Desaparece
      Animated.parallel([
          Animated.spring(heartScale, { toValue: 1.5, friction: 4, useNativeDriver: true }),
          Animated.timing(heartOpacity, { toValue: 0, duration: 800, delay: 200, useNativeDriver: true })
      ]).start();
  };

  const handleCrownPress = () => {
      Vibration.vibrate([0, 50, 100, 50]); // Padrão de vibração duplo
      if (Platform.OS === 'android') {
          ToastAndroid.show('👑 A Dona da P* Toda! 👑', ToastAndroid.SHORT);
      }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const displayUser = user || { name: "Amor da Minha Vida", age: "20", image: null };

  const funFacts = [
    { icon: "diamond", label: "Cargo Oficial", value: "CEO do meu Coração" },
    { icon: "infinite", label: "Salário", value: "Beijos, Mimos e Pix (as vezes)" },
    { icon: "battery-charging", label: "Nível de Estresse", value: "Varia de acordo com a fome 🍔" },
    { icon: "ribbon", label: "Poder Especial", value: "Ficar linda mesmo com o pé preto!" },
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* FUNDO TEMÁTICO */}
      <LinearGradient
        colors={[COLORS.background, '#000', COLORS.primary]} 
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1.2 }}
        style={StyleSheet.absoluteFillObject}
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.6)', '#000']} 
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.header}>
            <Ionicons name="sparkles" size={24} color={COLORS.primary} />
            <Text style={styles.headerTitle}>Certificado de Perfeição</Text>
            <Ionicons name="sparkles" size={24} color={COLORS.primary} />
        </View>

        {/* FOTO GRANDE (AGORA INTERATIVA) */}
        <TouchableWithoutFeedback onPress={handleVinylPress}>
            <View style={styles.imageContainer}>
                <View style={styles.imageBorder}>
                    {displayUser.image ? (
                        <SpinningVinyl 
                            source={{ uri: displayUser.image }}
                            size={VINYL_SIZE}
                            rotate={true} 
                        />
                    ) : (
                        <View style={[styles.placeholderImage, { backgroundColor: '#222', justifyContent:'center', alignItems:'center' }]}>
                            <Ionicons name="heart" size={80} color="#555" />
                        </View>
                    )}
                    
                    {/* CORAÇÃO ANIMADO (SÓ APARECE NO CLIQUE) */}
                    <Animated.View style={[
                        StyleSheet.absoluteFill, 
                        { 
                            justifyContent: 'center', 
                            alignItems: 'center',
                            opacity: heartOpacity,
                            transform: [{ scale: heartScale }]
                        }
                    ]}>
                        <Ionicons name="heart" size={120} color="rgba(255,255,255,0.9)" style={{ shadowColor: '#FFF', shadowRadius: 10, shadowOpacity: 1 }} />
                    </Animated.View>

                </View>
                
                {/* COROA INTERATIVA */}
                <TouchableOpacity activeOpacity={0.7} onPress={handleCrownPress} style={styles.crownContainer}>
                    <Ionicons name="trophy" size={28} color="#FFD700" />
                </TouchableOpacity>
            </View>
        </TouchableWithoutFeedback>

        {/* Nome e Idade */}
        <View style={styles.nameContainer}>
            <Text style={styles.name}>{displayUser.name}</Text>
            <Text style={styles.age}>{displayUser.age} anos de pura beleza</Text>
        </View>

        {/* CARTÃO DE DADOS (AGORA COM ANIMAÇÃO INDIVIDUAL) */}
        <View style={styles.statsCard}>
            {funFacts.map((fact, index) => (
                <AnimatedFactRow key={index} fact={fact} index={index} />
            ))}
        </View>

        {/* Mensagem Final */}
        <TouchableOpacity activeOpacity={0.8} onPress={() => Vibration.vibrate(50)} style={styles.footer}>
            <Text style={styles.footerText}>
                Este documento comprova que você é a pessoa mais incrível desse mundo.
            </Text>
            <Ionicons name="heart" size={40} color={COLORS.primary} style={{marginTop: 15, opacity: 0.9}} />
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 20 },

  // Header
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 30, gap: 10 },
  headerTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 3, opacity: 0.9 },

  // Imagem Container e Borda Brilhante
  imageContainer: { marginBottom: 25, position: 'relative' },
  imageBorder: {
    width: width * 0.65, 
    height: width * 0.65,
    borderRadius: (width * 0.65) / 2,
    borderWidth: 3,
    borderColor: COLORS.primary, 
    padding: 6, 
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 15,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    borderRadius: 1000,
  },
  crownContainer: {
    position: 'absolute',
    bottom: 5,
    right: 15,
    backgroundColor: '#FFF',
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    borderWidth: 2,
    borderColor: '#f0f0f0',
    zIndex: 10, // Garante que a coroa fique clicável acima de tudo
  },

  // Nome
  nameContainer: { alignItems: 'center', marginBottom: 40 },
  name: { color: '#FFF', fontSize: 32, fontWeight: 'bold', textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 10 },
  age: { color: 'rgba(255,255,255,0.6)', fontSize: 14, marginTop: 5, textTransform: 'uppercase', letterSpacing: 1 },

  // Card de Fatos
  statsCard: {
    width: '100%',
    backgroundColor: 'rgba(20,20,20,0.6)', 
    borderRadius: 24,
    padding: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  factRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  iconBox: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  factTextContainer: { flex: 1 },
  factLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11, textTransform: 'uppercase', marginBottom: 3, fontWeight: 'bold' },
  factValue: { color: '#FFF', fontSize: 15, fontWeight: '600' },

  // Footer
  footer: { marginTop: 40, alignItems: 'center', paddingHorizontal: 30 },
  footerText: { color: 'rgba(255,255,255,0.5)', textAlign: 'center', fontSize: 13, lineHeight: 20, fontStyle: 'italic' },
});