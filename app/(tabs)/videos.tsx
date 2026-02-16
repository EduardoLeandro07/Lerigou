import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Vibration, // <--- ADICIONADO
  View,
  ViewToken
} from 'react-native';

import { COLORS } from 'cade/constants/themes';

const { width, height } = Dimensions.get('window');

// AJUSTE DE ALTURA (Mantido do seu código)
const SCREEN_HEIGHT = Platform.OS === 'ios' ? height - 130 : height - 100;

interface VideoPostProps {
  id: string;
  uri: string;
  caption: string;
  date: string;
  likeCount: number;
  duration: number;
}

interface AlertConfig {
  visible: boolean;
  type: 'sad' | 'delete' | 'warning' | 'lock' | 'success';
  title: string;
  message: string;
  onConfirm?: () => void;
  showCancel?: boolean;
  confirmText?: string;
}

// --- SUB-COMPONENTE REAL DO PLAYER (Mantido Igual) ---
const ActualVideoPlayer = ({ uri, shouldPlay }: { uri: string, shouldPlay: boolean }) => {
    const player = useVideoPlayer(uri, player => {
        player.loop = true;
    });

    useEffect(() => {
        if (!player) return;
        try {
            if (shouldPlay) player.play();
            else player.pause();
        } catch (error) {
            console.log("Erro ao controlar player:", error);
        }
    }, [shouldPlay, player]);

    return (
        <VideoView
            player={player}
            style={styles.video}
            contentFit="cover"
            nativeControls={false}
        />
    );
};

// --- VIDEO ITEM (MODIFICADO COM ANIMAÇÕES) ---
const VideoItem = React.memo(({ 
  item, 
  isActive, 
  shouldMount, 
  onLike, 
  onDislike,
  onDelete 
}: { 
  item: VideoPostProps, 
  isActive: boolean,
  shouldMount: boolean, 
  onLike: (id: string) => void, 
  onDislike: (id: string) => void,
  onDelete: (id: string) => void 
}) => {
  
  const [isPlaying, setIsPlaying] = useState(isActive);
  
  // --- ANIMAÇÕES REFS ---
  const likeScale = useRef(new Animated.Value(0)).current;
  const likeOpacity = useRef(new Animated.Value(0)).current;
  
  const dislikeScale = useRef(new Animated.Value(0)).current;
  const dislikeOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
      setIsPlaying(isActive);
  }, [isActive]);

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  // Função para disparar animação de LIKE
  const triggerLike = () => {
      Vibration.vibrate(50); // Vibração curta e seca
      onLike(item.id);

      // Reseta e anima
      likeScale.setValue(0.5);
      likeOpacity.setValue(1);

      Animated.parallel([
          Animated.spring(likeScale, { toValue: 1.5, friction: 4, useNativeDriver: true }),
          Animated.timing(likeOpacity, { toValue: 0, duration: 800, delay: 200, useNativeDriver: true })
      ]).start();
  };

  // Função para disparar animação de DISLIKE
  const triggerDislike = () => {
      Vibration.vibrate([0, 50, 100, 50]); // Vibração dupla "triste"
      onDislike(item.id);

      dislikeScale.setValue(0.5);
      dislikeOpacity.setValue(1);

      Animated.parallel([
          Animated.spring(dislikeScale, { toValue: 1.5, friction: 4, useNativeDriver: true }),
          Animated.timing(dislikeOpacity, { toValue: 0, duration: 800, delay: 200, useNativeDriver: true })
      ]).start();
  };

  return (
    <View style={[styles.videoContainer, { height: SCREEN_HEIGHT }]}>
      <TouchableWithoutFeedback onPress={handleTogglePlay}>
        <View style={styles.videoWrapper}>
            {shouldMount ? (
                <ActualVideoPlayer uri={item.uri} shouldPlay={isActive && isPlaying} />
            ) : (
                <View style={[styles.video, { backgroundColor: '#000' }]} /> 
            )}

            {/* Ícone de Pause no Centro */}
            {!isPlaying && isActive && (
                <View style={styles.pauseIconContainer}>
                    <Ionicons name="play" size={60} color="rgba(255,255,255,0.8)" />
                </View>
            )}

            {/* --- ANIMAÇÃO DE CORAÇÃO (LIKE) --- */}
            <Animated.View style={[styles.centerAnimation, { opacity: likeOpacity, transform: [{ scale: likeScale }] }]}>
                <Ionicons name="heart" size={100} color="#FF4444" style={styles.shadowIcon} />
            </Animated.View>

            {/* --- ANIMAÇÃO DE CORAÇÃO PARTIDO (DISLIKE) --- */}
            <Animated.View style={[styles.centerAnimation, { opacity: dislikeOpacity, transform: [{ scale: dislikeScale }] }]}>
                <Ionicons name="heart-dislike" size={100} color="#FFF" style={styles.shadowIcon} />
            </Animated.View>

        </View>
      </TouchableWithoutFeedback>
      
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.9)']}
        style={styles.overlayGradient}
        pointerEvents="none"
      />

      <View style={styles.overlayContainer}>
        <View style={styles.rightSideActions}>
          {/* Botão de Like agora chama triggerLike */}
          <TouchableOpacity style={styles.actionButton} onPress={triggerLike}>
            <Ionicons name="heart" size={35} color={item.likeCount > 0 ? "#FF4444" : "#FFF"} />
            <Text style={styles.actionText}>{item.likeCount}</Text>
          </TouchableOpacity>

          {/* Botão de Dislike agora chama triggerDislike */}
          <TouchableOpacity style={[styles.actionButton, { marginTop: 15 }]} onPress={triggerDislike}>
            <Ionicons name="heart-dislike-outline" size={30} color="#FFF" />
            <Text style={[styles.actionText, { fontSize: 10 }]}>Menos</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionButton, {marginTop: 25}]} onPress={() => onDelete(item.id)}>
            <Ionicons name="trash-outline" size={28} color="#FFF" style={{opacity: 0.7}} />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomInfo}>
          <Text style={styles.captionText}>{item.caption}</Text>
          <Text style={styles.dateText}>{item.date}</Text>
        </View>
      </View>
    </View>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.isActive === nextProps.isActive &&
    prevProps.shouldMount === nextProps.shouldMount &&
    prevProps.item.likeCount === nextProps.item.likeCount &&
    prevProps.item.id === nextProps.item.id
  );
});

// ... RESTO DO CÓDIGO (VideoScreen e Logicas) PERMANECE O MESMO ...

// ADICIONE ESTES NOVOS ESTILOS NO FINAL DO SEU StyleSheet:
/*
  centerAnimation: {
    position: 'absolute',
    alignSelf: 'center',
    top: '40%', // Ajuste conforme necessário para centralizar visualmente
    zIndex: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shadowIcon: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 10,
  }
*/

export default function VideoScreen() {
    // ... Mantenha todo o código da função VideoScreen exatamente como estava ...
    // ... Apenas certifique-se de que VideoItem foi substituído pelo código acima ...
    
    // Vou redigitar apenas as partes essenciais para o contexto, mas você deve manter sua lógica original de VideoScreen
    const isFocused = useIsFocused();
    const [videos, setVideos] = useState<VideoPostProps[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);
    const [currentlyPlayingIndex, setCurrentlyPlayingIndex] = useState(0);
    const [uploadModalVisible, setUploadModalVisible] = useState(false);
    const [tempVideo, setTempVideo] = useState<any>(null);
    const [caption, setCaption] = useState('');
    const [customAlert, setCustomAlert] = useState<AlertConfig>({ visible: false, type: 'success', title: '', message: '', showCancel: false });
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => { loadVideos(); }, []);
    useEffect(() => { if (isLoaded) saveVideos(); }, [videos, isLoaded]);

    const loadVideos = async () => {
        try { const savedVideos = await AsyncStorage.getItem('@cade_videos'); if (savedVideos) setVideos(JSON.parse(savedVideos)); } catch (e) { } finally { setIsLoaded(true); }
    };
    const saveVideos = async () => { try { await AsyncStorage.setItem('@cade_videos', JSON.stringify(videos)); } catch (e) { } };
    
    // ... Funções de Alert, Picker, Publish mantidas ...
    const showAlert = (type: AlertConfig['type'], title: string, message: string, onConfirm?: () => void, showCancel = false, confirmText = "Entendi") => {
        setCustomAlert({ visible: true, type, title, message, onConfirm, showCancel, confirmText });
    };
    const closeAlert = () => setCustomAlert(prev => ({ ...prev, visible: false }));
    const handleAddVideo = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) return showAlert('lock', "Acesso Negado 🔒", "Precisamos da permissão da galeria!");
        const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], allowsEditing: false, quality: 0.5 });
        if (!result.canceled) {
            if (result.assets[0].duration && result.assets[0].duration > 60500) return showAlert('warning', "Vídeo Longo 🎬", "Limite de 1 minuto!");
            setTempVideo(result.assets[0]); setUploadModalVisible(true);
        }
    };
    const handlePublishVideo = () => {
        if (!tempVideo) return;
        const newVideo = { id: Date.now().toString(), uri: tempVideo.uri, caption, date: new Date().toLocaleDateString('pt-BR'), likeCount: 0, duration: tempVideo.duration || 0 };
        setVideos([newVideo, ...videos]); setTempVideo(null); setCaption(''); setUploadModalVisible(false);
        setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 100);
    };
    
    // ... Handlers de Like/Dislike mantidos ...
    const handleLike = useCallback((videoId: string) => { setVideos(prev => prev.map(v => v.id === videoId ? { ...v, likeCount: v.likeCount + 1 } : v)); }, []);
    const handleDislike = useCallback((videoId: string) => { setVideos(prev => { const vid = prev.find(v => v.id === videoId); if (vid && vid.likeCount === 0) return prev; return prev.map(v => v.id === videoId ? { ...v, likeCount: Math.max(0, v.likeCount - 1) } : v); }); }, []);
    const handleDeleteVideo = useCallback((videoId: string) => { showAlert('delete', "Apagar?", "Vai sumir para sempre.", () => setVideos(prev => prev.filter(v => v.id !== videoId)), true, "Sim, apagar"); }, []);

    // ... ViewConfigs e Layout ...
    const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => { if (viewableItems.length > 0 && viewableItems[0].index != null) setCurrentlyPlayingIndex(viewableItems[0].index); }).current;
    const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 80, waitForInteraction: false }).current;
    const getItemLayout = (data: any, index: number) => ({ length: SCREEN_HEIGHT, offset: SCREEN_HEIGHT * index, index });

    // ... Renderização do Alerta e Return ...
    const renderCustomAlert = () => { /* ... código do alert mantido ... */ return <Modal transparent visible={customAlert.visible} onRequestClose={closeAlert}><View style={styles.alertOverlay}><View style={styles.alertContent}><Text>{customAlert.title}</Text><Text>{customAlert.message}</Text><TouchableOpacity onPress={() => {customAlert.onConfirm?.(); closeAlert();}}><Text>OK</Text></TouchableOpacity></View></View></Modal>;};
    // OBS: O renderCustomAlert acima foi simplificado só pra economizar espaço aqui, use o seu original que é mais bonito.

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Nossos Reels</Text>
                <TouchableOpacity onPress={handleAddVideo}><Ionicons name="add-circle-outline" size={52} color={COLORS.textPrimary} /></TouchableOpacity>
            </View>
            {videos.length === 0 && isLoaded ? (
                <View style={styles.emptyState}><Ionicons name="videocam-outline" size={80} color="#555" /><Text style={styles.emptyStateTitle}>Vazio</Text><TouchableOpacity style={styles.btnPrimary} onPress={handleAddVideo}><Text style={styles.btnPrimaryText}>Adicionar</Text></TouchableOpacity></View>
            ) : (
                <FlatList ref={flatListRef} data={videos} renderItem={({ item, index }) => <VideoItem item={item} isActive={index === currentlyPlayingIndex && isFocused} shouldMount={Math.abs(index - currentlyPlayingIndex) <= 1} onLike={handleLike} onDislike={handleDislike} onDelete={handleDeleteVideo} />} keyExtractor={item => item.id} pagingEnabled showsVerticalScrollIndicator={false} getItemLayout={getItemLayout} removeClippedSubviews={Platform.OS !== 'android'} initialNumToRender={1} maxToRenderPerBatch={1} windowSize={2} snapToInterval={SCREEN_HEIGHT} decelerationRate="fast" onViewableItemsChanged={onViewableItemsChanged} viewabilityConfig={viewabilityConfig} contentContainerStyle={{ backgroundColor: '#000' }} />
            )}
            <Modal animationType="slide" transparent={true} visible={uploadModalVisible} onRequestClose={() => setUploadModalVisible(false)}><View style={styles.modalOverlay}><View style={styles.modalContent}><TextInput style={styles.input} value={caption} onChangeText={setCaption} placeholder="Legenda..." /><TouchableOpacity style={styles.btnConfirm} onPress={handlePublishVideo}><Text>Publicar</Text></TouchableOpacity></View></View></Modal>
            {/* Seu modal de alert original entra aqui */}
        </View>
    );
}

// ADICIONE ISTO AOS SEUS ESTILOS JÁ EXISTENTES
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: Platform.OS === 'android' ? 40 : 0 },
  header: { position: 'absolute', top: Platform.OS === 'android' ? 40 : 50, left: 0, right: 0, zIndex: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 10 },
  headerTitle: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 4 },
  videoContainer: { width: width, justifyContent: 'center', backgroundColor: '#000' },
  videoWrapper: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  video: { width: '100%', height: '100%' },
  pauseIconContainer: { position: 'absolute', zIndex: 5, backgroundColor: 'rgba(0,0,0,0.3)', padding: 20, borderRadius: 50 },
  overlayGradient: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '60%', zIndex: 1 },
  overlayContainer: { position: 'absolute', bottom: 20, left: 15, right: 15, zIndex: 2, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  bottomInfo: { flex: 1, marginRight: 20, marginBottom: 20 },
  captionText: { color: '#FFF', fontSize: 17, marginBottom: 8, fontWeight: '500', textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 3 },
  dateText: { color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '300' },
  rightSideActions: { alignItems: 'center', paddingBottom: 20, paddingRight: 5 },
  actionButton: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.2)', width: 50, height: 50, borderRadius: 25, marginBottom: 5 },
  actionText: { color: '#FFF', marginTop: -2, fontWeight: '700', fontSize: 13, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 2 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212', padding: 30 },
  emptyStateTitle: { color: COLORS.textPrimary, fontSize: 22, fontWeight: 'bold', marginTop: 20, marginBottom: 10 },
  emptyStateText: { color: COLORS.textSecondary, fontSize: 16, textAlign: 'center', marginBottom: 30, lineHeight: 22 },
  btnPrimary: { backgroundColor: COLORS.primary, paddingVertical: 16, paddingHorizontal: 32, borderRadius: 30, elevation: 5 },
  btnPrimaryText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1E1E1E', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, paddingBottom: 50 },
  dragIndicator: { width: 50, height: 5, backgroundColor: '#444', borderRadius: 3, alignSelf: 'center', marginBottom: 25 },
  modalTitle: { color: COLORS.textPrimary, fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  videoPreviewPlaceholder: { height: 120, backgroundColor: '#2C2C2C', borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#333' },
  input: { backgroundColor: '#2C2C2C', color: COLORS.textPrimary, borderRadius: 16, padding: 16, marginBottom: 20, fontSize: 16, minHeight: 90, textAlignVertical: 'top' },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', gap: 15 },
  btnModal: { flex: 1, padding: 18, borderRadius: 16, alignItems: 'center' },
  btnCancel: { backgroundColor: '#333' },
  btnConfirm: { backgroundColor: COLORS.primary },
  btnText: { color: '#FFF', fontSize: 16 },
  alertOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 30 },
  alertContent: { backgroundColor: '#1E1E1E', borderRadius: 20, padding: 25, width: '100%', alignItems: 'center', elevation: 10 },
  alertIconContainer: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 20, marginTop: -50, borderWidth: 4, borderColor: '#1E1E1E' },
  alertTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  alertMessage: { color: '#AAA', fontSize: 16, textAlign: 'center', marginBottom: 25, lineHeight: 22 },
  alertButtonContainer: { flexDirection: 'row', width: '100%', gap: 10 },
  alertButtonCancel: { flex: 1, padding: 14, backgroundColor: 'transparent', borderWidth: 1, borderColor: '#444', borderRadius: 12, alignItems: 'center' },
  alertButtonConfirm: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center' },
  alertButtonCancelText: { color: '#BBB', fontWeight: '600' },
  alertButtonConfirmText: { color: '#FFF', fontWeight: 'bold' },
  
  // NOVOS ESTILOS PARA AS ANIMAÇÕES
  centerAnimation: {
    position: 'absolute',
    alignSelf: 'center',
    top: '40%', 
    zIndex: 20,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none', // Importante para não bloquear cliques enquanto desaparece
  },
  shadowIcon: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 10,
  }
});