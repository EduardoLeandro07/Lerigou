import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from 'cade/constants/themes';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Dimensions,
  // Image, // <-- Removido pois vamos usar o Vinil
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  ToastAndroid,
  View
} from 'react-native';

// IMPORTANDO O COMPONENTE DE VINIL
import { SpinningVinyl } from 'cade/components/SpinningVinyl';

const { width } = Dimensions.get('window');
// Definindo o tamanho do vinil para caber dentro da borda brilhante
const VINYL_SIZE = width * 0.6; 

export default function HomeScreen() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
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

        {/* FOTO GRANDE (AGORA GIRANDO) */}
        <View style={styles.imageContainer}>
            <View style={styles.imageBorder}>
                {displayUser.image ? (
                    // SUBSTITUIÇÃO AQUI: Usando o SpinningVinyl
                    <SpinningVinyl 
                        source={{ uri: displayUser.image }}
                        size={VINYL_SIZE}
                        rotate={true} // Faz girar!
                    />
                ) : (
                    // Placeholder estático caso não tenha imagem
                    <View style={[styles.placeholderImage, { backgroundColor: '#222', justifyContent:'center', alignItems:'center' }]}>
                        <Ionicons name="heart" size={80} color="#555" />
                    </View>
                )}
            </View>
            <View style={styles.crownContainer}>
                <Ionicons name="trophy" size={28} color="#FFD700" />
            </View>
        </View>

        {/* Nome e Idade */}
        <View style={styles.nameContainer}>
            <Text style={styles.name}>{displayUser.name}</Text>
            <Text style={styles.age}>{displayUser.age} anos de pura beleza</Text>
        </View>

        {/* CARTÃO DE DADOS */}
        <View style={styles.statsCard}>
            {funFacts.map((fact, index) => (
                <View key={index} style={styles.factRow}>
                    <View style={styles.iconBox}>
                        <Ionicons name={fact.icon as any} size={22} color={COLORS.primary} />
                    </View>
                    <View style={styles.factTextContainer}>
                        <Text style={styles.factLabel}>{fact.label}</Text>
                        <Text style={styles.factValue}>{fact.value}</Text>
                    </View>
                </View>
            ))}
        </View>

        {/* Mensagem Final */}
        <View style={styles.footer}>
            <Text style={styles.footerText}>
                Este documento comprova que você é a pessoa mais incrível desse mundo.
            </Text>
            <Ionicons name="heart" size={40} color={COLORS.primary} style={{marginTop: 15, opacity: 0.9}} />
        </View>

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
    width: width * 0.65, // Tamanho total do container
    height: width * 0.65,
    borderRadius: (width * 0.65) / 2,
    borderWidth: 3,
    borderColor: COLORS.primary, // Cor do tema na borda
    // Padding para o vinil não encostar na borda brilhante
    padding: 6, 
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    
    // Sombra brilhante na cor do tema
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 15,
  },
  // Estilo apenas para o placeholder (quando não tem foto)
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
    borderColor: '#f0f0f0'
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