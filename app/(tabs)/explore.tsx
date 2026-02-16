import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  Dimensions,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// --- CONFIGURAÇÃO E DADOS ---

interface GameItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  tag?: string; 
  colors: [string, string]; 
  shadowColor: string; // Cor para o brilho/sombra
  route: string;
}

const GAMES: GameItem[] = [
  {
    id: 'timer',
    title: 'Nossa Jornada', // Ou "Tempo Juntos"
    subtitle: 'Cada segundo ao seu lado conta',
    icon: 'hourglass-outline',
    tag: '∞ Infinito', // Uma tag especial
    colors: ['#4facfe', '#00f2fe'], // Um gradiente Azul/Ciano (remete a tempo/infinito)
    shadowColor: 'rgba(79, 172, 254, 0.4)',
    route: '/games/GameTimer'
  },

  {
    id: 'roulette',
    title: 'Roleta da Decisão',
    subtitle: 'Acabe com a indecisão do Filme!',
    icon: 'aperture-outline',
    tag: '🔥 Popular',
    colors: ['#00F260', '#0575E6'], // Verde Elétrico para Azul
    shadowColor: 'rgba(0, 242, 96, 0.4)',
    route: '/games/GameRoulette'
  },
  {
    id: 'quiz',
    title: 'Quiz do Casal',
    subtitle: 'Teste a sintonia de vocês',
    icon: 'heart-circle-outline',
    tag: '❤️ Love',
    colors: ['#FF512F', '#DD2476'], // Laranja para Rosa Choque
    shadowColor: 'rgba(255, 81, 47, 0.4)',
    route: '/games/GameQuiz' 
  },
  {
    id: 'dice',
    title: 'Dados do Destino',
    subtitle: 'Ações picantes ou românticas',
    icon: 'cube-outline',
    colors: ['#8E2DE2', '#4A00E0'], // Roxo Neon
    shadowColor: 'rgba(142, 45, 226, 0.4)',
    route: '/games/GameDice'
  },
  {
    id: 'scratch',
    title: 'Raspadinha Surpresa',
    subtitle: 'Raspe para ganhar um prêmio',
    icon: 'gift-outline',
    colors: ['#DA22FF', '#9733EE'], // Magenta
    shadowColor: 'rgba(218, 34, 255, 0.4)',
    route: '/games/GameScratch'
  },
];

const { width } = Dimensions.get('window');

// --- COMPONENTE PRINCIPAL ---

export default function ExploreScreen() {
  const router = useRouter();

  const handleGamePress = (game: GameItem) => {
    if (game.route) {
      console.log(`Navegando para: ${game.route}`);
      // O push empilha a tela do jogo POR CIMA das abas
      router.push(game.route as any); 
    } else {
      alert(`Em breve: ${game.title}`);
    }
  };

  // Renderização de cada Cartão
  const renderGameCard = ({ item, index }: { item: GameItem, index: number }) => (
    <TouchableOpacity 
      activeOpacity={0.9} 
      onPress={() => handleGamePress(item)}
      style={[styles.cardContainer, { shadowColor: item.colors[0] }]} // Sombra dinâmica no iOS
    >
      <LinearGradient
        colors={item.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardGradient}
      >
        {/* Tag Flutuante (se existir) */}
        {item.tag && (
          <View style={styles.tagContainer}>
            <Text style={styles.tagText}>{item.tag}</Text>
          </View>
        )}

        <View style={styles.cardContent}>
          {/* Ícone Grande à Esquerda */}
          <View style={styles.iconBox}>
            <Ionicons name={item.icon as any} size={36} color="#FFF" />
          </View>

          {/* Textos */}
          <View style={styles.textContainer}>
            <Text style={styles.gameTitle}>{item.title}</Text>
            <Text style={styles.gameSubtitle} numberOfLines={2}>{item.subtitle}</Text>
          </View>
        </View>

        {/* Decoração de Fundo (Abstrata) */}
        <View style={styles.bgDecorationCircle} />
        <Ionicons name={item.icon as any} size={140} color="rgba(255,255,255,0.06)" style={styles.bgDecorationIcon} />
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <LinearGradient 
      colors={['#1A1A2E', '#000000']} // Fundo geral do app (Dark Blue -> Black)
      style={styles.container}
    >
      <StatusBar style="light" />
      <SafeAreaView style={{ flex: 1 }}>
        
        {/* Cabeçalho Melhorado */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerLabel}>ARCADE DO AMOR</Text>
            <Text style={styles.headerTitle}>Vamos jogar?</Text>
          </View>
          <View style={styles.profileButton}>
            <Ionicons name="game-controller-outline" size={24} color="#FFF" />
          </View>
        </View>

        {/* Lista de Jogos */}
        <FlatList
          data={GAMES}
          keyExtractor={(item) => item.id}
          renderItem={renderGameCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 24 }} />}
        />

      </SafeAreaView>
    </LinearGradient>
  );
}

// --- ESTILOS ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 30,
  },
  headerLabel: {
    color: '#8E2DE2', // Um roxo neon para destaque
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#FFF',
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'sans-serif-medium',
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },

  // Lista
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 50,
  },

  // Card Styles
  cardContainer: {
    height: 120,
    borderRadius: 24,
    // Sombra Neon (Funciona bem no iOS, no Android usa elevation padrão)
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  cardGradient: {
    flex: 1,
    borderRadius: 24,
    paddingHorizontal: 20,
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden', // Corta a decoração que vazar
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)', // Borda sutil "glass"
  },
  
  // Conteúdo do Card
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 2,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    backdropFilter: 'blur(10px)', // Apenas web/algumas versões, mas não quebra nada
  },
  textContainer: {
    flex: 1,
    paddingRight: 10,
  },
  gameTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  gameSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 5,
  },

  // Tags (ex: Popular)
  tagContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 3,
  },
  tagText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },

  // Decoração de Fundo
  bgDecorationCircle: {
    position: 'absolute',
    top: -50,
    left: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  bgDecorationIcon: {
    position: 'absolute',
    bottom: -30,
    right: -20,
    transform: [{ rotate: '-15deg' }],
  },
});