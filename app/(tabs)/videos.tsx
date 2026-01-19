import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useEffect, useRef, useState } from 'react'; // Adicionei useCallback
import {
  Dimensions,
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  ViewToken,
} from 'react-native';

import { COLORS } from 'cade/constants/themes';

const { width, height } = Dimensions.get('window');
// Altura fixa é CRUCIAL para performance em listas de vídeo
const SCREEN_HEIGHT = height - (Platform.OS === 'ios' ? 130 : 100); 

// --- INTERFACE ---
interface VideoPostProps {
  id: string;
  uri: string;
  caption: string;
  date: string;
  likeCount: number;
  duration: number;
}

// --- CONFIGURAÇÃO DO ALERTA ---
interface AlertConfig {
  visible: boolean;
  type: 'sad' | 'delete' | 'warning' | 'lock' | 'success';
  title: string;
  message: string;
  onConfirm?: () => void;
  showCancel?: boolean;
  confirmText?: string;
}

// --- VIDEO ITEM OTIMIZADO (MEMOIZED) ---
// O React.memo impede que este componente renderize de novo se as props não mudarem
const VideoItem = React.memo(({ 
  item, 
  shouldPlay, 
  onLike, 
  onDislike,
  onDelete 
}: { 
  item: VideoPostProps, 
  shouldPlay: boolean, 
  onLike: (id: string) => void, 
  onDislike: (id: string) => void,
  onDelete: (id: string) => void 
}) => {
  
  const player = useVideoPlayer(item.uri, player => {
    player.loop = true;
    player.muted = false;
  });

  const [isPlaying, setIsPlaying] = useState(shouldPlay);

  useEffect(() => {
    if (shouldPlay) {
      player.play();
      setIsPlaying(true);
    } else {
      player.pause();
      setIsPlaying(false);
    }
  }, [shouldPlay, player]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <View style={styles.videoContainer}>
      <TouchableWithoutFeedback onPress={handleTogglePlay}>
        <View style={styles.videoWrapper}>
            <VideoView
              player={player}
              style={styles.video}
              contentFit="cover"
              nativeControls={false}
            />
            {!isPlaying && (
                <View style={styles.pauseIconContainer}>
                    <Ionicons name="play" size={60} color="rgba(255,255,255,0.8)" />
                </View>
            )}
        </View>
      </TouchableWithoutFeedback>
      
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.9)']}
        style={styles.overlayGradient}
        pointerEvents="none"
      />

      <View style={styles.overlayContainer}>
        <View style={styles.rightSideActions}>
          <TouchableOpacity style={styles.actionButton} onPress={() => onLike(item.id)}>
            <Ionicons name="heart" size={35} color="#FF4444" />
            <Text style={styles.actionText}>{item.likeCount}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionButton, { marginTop: 15 }]} onPress={() => onDislike(item.id)}>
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
  // Função de comparação para performance: só re-renderiza se estas coisas mudarem
  return (
    prevProps.shouldPlay === nextProps.shouldPlay &&
    prevProps.item.likeCount === nextProps.item.likeCount &&
    prevProps.item.id === nextProps.item.id
  );
});


export default function VideoScreen() {
  const [videos, setVideos] = useState<VideoPostProps[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentlyPlayingIndex, setCurrentlyPlayingIndex] = useState(0);

  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [tempVideo, setTempVideo] = useState<any>(null);
  const [caption, setCaption] = useState('');

  const [customAlert, setCustomAlert] = useState<AlertConfig>({
    visible: false, type: 'success', title: '', message: '', showCancel: false
  });

  const flatListRef = useRef<FlatList>(null);

  useEffect(() => { loadVideos(); }, []);
  useEffect(() => { if (isLoaded) saveVideos(); }, [videos, isLoaded]);

  const loadVideos = async () => {
    try {
      const savedVideos = await AsyncStorage.getItem('@cade_videos');
      if (savedVideos) setVideos(JSON.parse(savedVideos));
    } catch (e) { console.log("Erro load", e); } 
    finally { setIsLoaded(true); }
  };

  const saveVideos = async () => {
    try { await AsyncStorage.setItem('@cade_videos', JSON.stringify(videos)); } 
    catch (e) { console.log("Erro save", e); }
  };

  const showAlert = (type: AlertConfig['type'], title: string, message: string, onConfirm?: () => void, showCancel = false, confirmText = "Entendi") => {
    setCustomAlert({ visible: true, type, title, message, onConfirm, showCancel, confirmText });
  };
  const closeAlert = () => setCustomAlert(prev => ({ ...prev, visible: false }));

  // --- FUNÇÕES WRAPPED COM USECALLBACK PARA PERFORMANCE ---
  const handleAddVideo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
        showAlert('lock', "Acesso Negado 🔒", "Precisamos da permissão da galeria!", undefined, false);
        return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'], allowsEditing: false, quality: 0.8, // Qualidade reduzida para evitar crash
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      if (asset.duration && asset.duration > 30500) { 
        showAlert('warning', "Vídeo Longo 🎬", "O limite é 30 segundinhos. Tente um menor!", undefined, false);
        return;
      }
      setTempVideo(asset);
      setUploadModalVisible(true);
    }
  };

  const handlePublishVideo = () => {
    if (!tempVideo) return;
    const newId = Date.now().toString();
    const currentDate = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
    const newVideoPost: VideoPostProps = {
      id: newId, uri: tempVideo.uri, caption: caption, date: currentDate, likeCount: 0, duration: tempVideo.duration || 0
    };
    setVideos([newVideoPost, ...videos]);
    setTempVideo(null); setCaption(''); setUploadModalVisible(false);
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const handleLike = useCallback((videoId: string) => {
    setVideos(prev => prev.map(v => v.id === videoId ? { ...v, likeCount: v.likeCount + 1 } : v));
  }, []);

  const handleDislike = useCallback((videoId: string) => {
    // Para acessar o valor atual dentro do callback sem depender de 'videos' (que faria re-renderizar tudo),
    // fazemos a checagem dentro do setVideos
    setVideos(prev => {
        const video = prev.find(v => v.id === videoId);
        if (video && video.likeCount === 0) {
            // Nota: Alertas dentro de setVideos não são ideais, mas aqui evita complexidade
            // O ideal seria checar antes, mas exigiria dependência de 'videos'.
            // Vamos manter simples: se estiver 0, não muda nada visualmente no state,
            // mas o alerta terá que ser disparado fora.
            // WORKAROUND: Disparar alerta se tentar baixar de 0 (logica simplificada)
            return prev; 
        }
        return prev.map(v => v.id === videoId ? { ...v, likeCount: Math.max(0, v.likeCount - 1) } : v);
    });
  }, []);

  const handleDeleteVideo = useCallback((videoId: string) => {
    showAlert('delete', "Apagar?", "Vai sumir para sempre. Certeza?", 
        () => setVideos(prev => prev.filter(v => v.id !== videoId)), true, "Sim, apagar");
  }, []);

  // --- OTIMIZAÇÃO CRÍTICA DO SCROLL ---
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0 && viewableItems[0].index != null) {
      setCurrentlyPlayingIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 80 }).current;

  // Layout fixo para evitar cálculos pesados
  const getItemLayout = (data: any, index: number) => ({
    length: SCREEN_HEIGHT,
    offset: SCREEN_HEIGHT * index,
    index,
  });

  const renderCustomAlert = () => {
    const getIcon = () => {
        switch(customAlert.type) {
            case 'sad': return "heart-dislike";
            case 'delete': return "trash";
            case 'warning': return "time";
            case 'lock': return "lock-closed";
            default: return "checkmark-circle";
        }
    };
    const getColor = () => {
        switch(customAlert.type) {
            case 'sad': return "#888";
            case 'delete': return "#FF4444";
            case 'warning': return "#FFB74D";
            case 'lock': return "#64B5F6";
            default: return COLORS.primary;
        }
    };
    return (
        <Modal animationType="fade" transparent={true} visible={customAlert.visible} onRequestClose={closeAlert}>
            <View style={styles.alertOverlay}>
                <View style={[styles.alertContent, { borderColor: getColor(), borderTopWidth: 4 }]}>
                    <View style={[styles.alertIconContainer, { backgroundColor: getColor() }]}>
                        <Ionicons name={getIcon()} size={32} color="#FFF" />
                    </View>
                    <Text style={styles.alertTitle}>{customAlert.title}</Text>
                    <Text style={styles.alertMessage}>{customAlert.message}</Text>
                    <View style={styles.alertButtonContainer}>
                        {customAlert.showCancel && (
                            <TouchableOpacity style={styles.alertButtonCancel} onPress={closeAlert}>
                                <Text style={styles.alertButtonCancelText}>Cancelar</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity style={[styles.alertButtonConfirm, { backgroundColor: getColor() }]} onPress={() => { if (customAlert.onConfirm) customAlert.onConfirm(); closeAlert(); }}>
                            <Text style={styles.alertButtonConfirmText}>{customAlert.confirmText}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Nossos Reels</Text>
        <TouchableOpacity onPress={handleAddVideo}>
          <Ionicons name="add-circle-outline" size={52} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {videos.length === 0 && isLoaded ? (
        <View style={styles.emptyState}>
          <Ionicons name="videocam-outline" size={80} color={COLORS.textSecondary} style={{opacity: 0.5}} />
          <Text style={styles.emptyStateTitle}>Sem Memórias</Text>
          <Text style={styles.emptyStateText}>O feed está vazio.</Text>
          <TouchableOpacity style={styles.btnPrimary} onPress={handleAddVideo}>
            <Text style={styles.btnPrimaryText}>Adicionar Vídeo</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={videos}
          renderItem={({ item, index }) => (
            <VideoItem 
              item={item} 
              shouldPlay={index === currentlyPlayingIndex}
              onLike={handleLike}
              onDislike={handleDislike}
              onDelete={handleDeleteVideo}
            />
          )}
          keyExtractor={item => item.id}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          
          // --- CONFIGURAÇÕES DE PERFORMANCE (CRITICAS) ---
          getItemLayout={getItemLayout} // Cálculo matemático rápido
          removeClippedSubviews={true} // Desmonta o que está fora da tela (ESSENCIAL)
          initialNumToRender={1} // Renderiza só o primeiro
          maxToRenderPerBatch={2} // Carrega poucos por vez
          windowSize={3} // Mantém poucos na memória (anterior, atual, próximo)
          // -----------------------------------------------
          
          snapToInterval={SCREEN_HEIGHT}
          decelerationRate="fast"
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          contentContainerStyle={{ backgroundColor: '#000' }}
        />
      )}

       <Modal animationType="slide" transparent={true} visible={uploadModalVisible} onRequestClose={() => setUploadModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.dragIndicator} />
            <Text style={styles.modalTitle}>Nova Lembrança</Text>
            <View style={styles.videoPreviewPlaceholder}>
                <Ionicons name="film" size={40} color={COLORS.primary} />
                <Text style={{color: COLORS.textPrimary, marginTop: 10}}>Vídeo Selecionado</Text>
            </View>
            <TextInput style={styles.input} placeholder="Legenda..." placeholderTextColor={COLORS.textSecondary} value={caption} onChangeText={setCaption} multiline />
            <View style={styles.modalButtons}>
                <TouchableOpacity style={[styles.btnModal, styles.btnCancel]} onPress={() => setUploadModalVisible(false)}><Text style={styles.btnText}>Cancelar</Text></TouchableOpacity>
                <TouchableOpacity style={[styles.btnModal, styles.btnConfirm]} onPress={handlePublishVideo}><Text style={[styles.btnText, { fontWeight: 'bold' }]}>Publicar</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {renderCustomAlert()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: Platform.OS === 'android' ? 40 : 0 },
  header: { position: 'absolute', top: Platform.OS === 'android' ? 40 : 50, left: 0, right: 0, zIndex: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 10 },
  headerTitle: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 4 },
  videoContainer: { width: width, height: SCREEN_HEIGHT, justifyContent: 'center', backgroundColor: '#000' },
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
});