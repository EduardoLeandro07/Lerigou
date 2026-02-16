import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import * as MediaLibrary from 'expo-media-library';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react'; // Adicionado useCallback
import {
  Animated,
  Dimensions,
  Easing,
  FlatList,
  Image,
  Modal,
  Platform,
  ScrollView,
  // ScrollView, // REMOVIDO: ScrollView causa vazamento de memória com listas grandes
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback, // <--- ADICIONE ISSO
  Vibration,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Mantenha seus imports
import { SpinningVinyl } from 'cade/components/SpinningVinyl';
import { COLORS, GRADIENTS } from 'cade/constants/themes';

const { width, height } = Dimensions.get('window');

// IDs fixos
const ALBUM_ID_FAV = 'album_fav';
const ALBUM_ID_US = 'album_us';
const ALBUM_ID_KIDS = 'album_kids';
const VINYL_PLACEHOLDER_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

// --- INTERFACES (Mantidas iguais) ---
interface StoryProps { id: string; title: string; img: any; isSpecial: boolean; }
interface PostProps { id: string; user: string; userAvatar: any; image: any; likes: number; caption: string; date: string; isFavorite: boolean; albumIds: string[]; }
interface UserProfile { name: string; image: string; }
interface AlertState { visible: boolean; title: string; message: string; type: 'info' | 'success' | 'error' | 'sad'; onConfirm?: () => void; showCancel?: boolean; }

export default function FeedScreen() {
  const [rainTimer, setRainTimer] = useState(0);

  // Efeito Timer
  useEffect(() => {
    if (rainTimer > 0) {
      const interval = setInterval(() => setRainTimer(prev => (prev > 0 ? prev - 1 : 0)), 1000);
      return () => clearInterval(interval);
    }
  }, [rainTimer]);

  const handleHeartRain = () => setRainTimer(prev => prev + 3);

  // --- ESTADOS ---
  const [stories, setStories] = useState<StoryProps[]>([]);
  const [posts, setPosts] = useState<PostProps[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Modais e UI
  const [selectionModalVisible, setSelectionModalVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [internalGalleryVisible, setInternalGalleryVisible] = useState(false);
  const [postOptionsVisible, setPostOptionsVisible] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostProps | null>(null);
  const [storyViewerVisible, setStoryViewerVisible] = useState(false);
  const [activeStory, setActiveStory] = useState<StoryProps | null>(null);
  const [activeStoryPosts, setActiveStoryPosts] = useState<PostProps[]>([]);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [alertState, setAlertState] = useState<AlertState>({ visible: false, title: '', message: '', type: 'info' });

  // Inputs
  const [tempImage, setTempImage] = useState<any>(null);
  const [caption, setCaption] = useState('');
  const [isStoryMode, setIsStoryMode] = useState(false);
  const [addToHighlights, setAddToHighlights] = useState(false);
  const [highlightMode, setHighlightMode] = useState<'new' | 'existing'>('existing');
  const [highlightTitle, setHighlightTitle] = useState('');
  const [isNewAlbumSpecial, setIsNewAlbumSpecial] = useState(false);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);

  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();

  const showAlert = (title: string, message: string, type: 'info'|'success'|'error'|'sad' = 'info', onConfirm?: () => void, showCancel = false) => {
    setAlertState({ visible: true, title, message, type, onConfirm, showCancel });
  };
  const closeAlert = () => setAlertState(prev => ({ ...prev, visible: false }));

  // --- CARREGAMENTO E PERSISTÊNCIA ---
  useEffect(() => {
    const loadAllData = async () => {
      try {
        const [savedPosts, savedStories, savedProfile] = await Promise.all([
             AsyncStorage.getItem('@cade_posts'),
             AsyncStorage.getItem('@cade_stories'),
             AsyncStorage.getItem('@user_profile')
        ]);

        if (savedPosts) {
            const parsed = JSON.parse(savedPosts);
            setPosts(parsed.map((p: any) => ({ ...p, albumIds: p.albumIds || [] })));
        }
        
        let loadedStories: StoryProps[] = savedStories ? JSON.parse(savedStories) : [];
        const defaultAlbums = [
            { id: ALBUM_ID_FAV, title: 'Favoritos', img: null, isSpecial: true },
            { id: ALBUM_ID_US, title: 'Nós', img: null, isSpecial: false },
            { id: ALBUM_ID_KIDS, title: 'Nossos Filhos', img: null, isSpecial: false },
        ];

        defaultAlbums.forEach(def => { if (!loadedStories.find(s => s.id === def.id)) loadedStories.push(def); });
        
        // Ordenação
        const sortOrder = [ALBUM_ID_FAV, ALBUM_ID_US, ALBUM_ID_KIDS];
        loadedStories.sort((a, b) => {
             const iA = sortOrder.indexOf(a.id), iB = sortOrder.indexOf(b.id);
             if (iA !== -1 && iB !== -1) return iA - iB;
             if (iA !== -1) return -1;
             if (iB !== -1) return 1;
             return 0;
        });

        setStories(loadedStories);
        if (savedProfile) setUserProfile(JSON.parse(savedProfile));
      } catch (e) { console.log("Erro load", e); } 
      finally { setIsLoaded(true); }
    };
    if (!mediaPermission?.granted) requestMediaPermission();
    loadAllData();
  }, []);

  useEffect(() => { if (isLoaded) AsyncStorage.setItem('@cade_posts', JSON.stringify(posts)); }, [posts, isLoaded]);
  useEffect(() => { if (isLoaded) AsyncStorage.setItem('@cade_stories', JSON.stringify(stories)); }, [stories, isLoaded]);

  // --- ACTIONS (Delete, Like, Publish, etc) ---
  const handleDeletePost = useCallback(() => {
    if (!selectedPost) return;
    setPostOptionsVisible(false);
    showAlert("Tem certeza?", "Essa memória será apagada permanentemente.", "error", () => {
        const updatedPosts = posts.filter(p => p.id !== selectedPost.id);
        setPosts(updatedPosts);
        
        // Atualiza capas dos álbuns se necessário
        const updatedStories = stories.map(story => {
            let remaining = story.id === ALBUM_ID_FAV 
                ? updatedPosts.filter(p => p.isFavorite)
                : updatedPosts.filter(p => p.albumIds?.includes(story.id));
            
            const isCover = story.img === selectedPost.image || (story.img?.uri && story.img.uri === selectedPost.image?.uri);
            if (isCover) return { ...story, img: remaining[0]?.image || null };
            return story;
        });
        setStories(updatedStories);
    }, true);
  }, [selectedPost, posts, stories]);

  const handleOpenStory = (story: StoryProps) => {
      const filtered = story.id === ALBUM_ID_FAV 
          ? posts.filter(p => p.isFavorite) 
          : posts.filter(p => p.albumIds?.includes(story.id));

      if (filtered.length === 0) return showAlert(story.title, "Álbum vazio.", "info");
      setActiveStoryPosts(filtered); setActiveStory(story); setCurrentStoryIndex(0); setStoryViewerVisible(true);
  };

  const handleLongPressStory = (story: StoryProps) => {
      if ([ALBUM_ID_FAV, ALBUM_ID_US, ALBUM_ID_KIDS].includes(story.id)) return;
      showAlert("Excluir Destaque", `Apagar "${story.title}"?`, "error", () => setStories(s => s.filter(x => x.id !== story.id)), true);
  };

  const handlePublish = () => {
    const newId = Date.now().toString();
    const date = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
    let targetIds: string[] = [];
    let storyId = selectedStoryId;

    if ((isStoryMode || addToHighlights)) {
        if (highlightMode === 'new') {
            const sid = Date.now().toString() + "_story";
            setStories([...stories, { id: sid, title: highlightTitle.trim() || 'Momentos', img: tempImage, isSpecial: isNewAlbumSpecial }]);
            storyId = sid;
        } else if (highlightMode === 'existing' && storyId) {
            setStories(stories.map(s => s.id === storyId ? { ...s, img: tempImage } : s));
        }
        if (storyId) targetIds.push(storyId);
    }

    const newPost: PostProps = {
        id: newId, user: userProfile?.name || 'User', userAvatar: userProfile?.image ? { uri: userProfile.image } : null,
        image: tempImage, likes: 0, caption: isStoryMode ? "" : caption, date, isFavorite: false, albumIds: targetIds
    };

    setPosts([newPost, ...posts]);
    if (isStoryMode) showAlert("Salvo!", "Memória guardada.", "success");
    
    // Reset inputs
    setCaption(''); setHighlightTitle(''); setAddToHighlights(false); setSelectedStoryId(null);
    setHighlightMode('existing'); setIsNewAlbumSpecial(false); setTempImage(null); setModalVisible(false);
  };

  const handleToggleFavorite = (pid: string) => {
    let isFav = false, pImg: any = null;
    const newPosts = posts.map(p => {
        if (p.id === pid) { isFav = !p.isFavorite; pImg = p.image; return { ...p, isFavorite: isFav }; }
        return p;
    });
    setPosts(newPosts);
    setStories(prev => prev.map(s => {
        if (s.id === ALBUM_ID_FAV) {
            if (isFav) return { ...s, img: pImg };
            const remains = newPosts.filter(p => p.isFavorite && p.id !== pid);
            return { ...s, img: remains[0]?.image || null };
        }
        return s;
    }));
  };

  // Actions menores
  const handleOpenPostOptions = (post: PostProps) => { setSelectedPost(post); setPostOptionsVisible(true); };
  const handleDownloadPost = async () => {
    if (!selectedPost) return;
    try { await MediaLibrary.createAssetAsync(selectedPost.image.uri || selectedPost.image); setPostOptionsVisible(false); showAlert("Salvo!", "Na galeria.", "success"); } 
    catch { showAlert("Erro", "Falha ao salvar.", "error"); }
  };
  const handleLike = (pid: string) => setPosts(ps => ps.map(p => p.id === pid ? { ...p, likes: p.likes + 1 } : p));
  const handleDislike = (pid: string) => setPosts(ps => ps.map(p => p.id === pid ? { ...p, likes: Math.max(0, p.likes - 1) } : p));
  
  const handleNewPost = () => { setIsStoryMode(false); setSelectionModalVisible(true); };
  const handleSelectOption = (src: 'camera'|'gallery') => { setSelectionModalVisible(false); setTimeout(() => pickImage(src), 300); };
  
  const pickImage = async (src: 'camera' | 'gallery') => {
    const opts: ImagePicker.ImagePickerOptions = { allowsEditing: true, aspect: [1, 1], quality: 0.8 }; // Reduzi qualidade para 0.8 para economizar RAM
    const res = src === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (!res.canceled) { setTempImage({ uri: res.assets[0].uri }); setAddToHighlights(false); setIsNewAlbumSpecial(false); setModalVisible(true); }
  };
  const handleNewStory = () => { if (!posts.length) return showAlert("Vazio", "Crie um post antes.", "info"); setIsStoryMode(true); setInternalGalleryVisible(true); };
  const selectInternalImage = (img: any) => { setTempImage(img); setInternalGalleryVisible(false); setAddToHighlights(true); setHighlightMode('existing'); setModalVisible(true); };

  // --- RENDER ITEMS ---
  const renderStory = ({ item }: { item: StoryProps }) => {
    const icon = item.id === ALBUM_ID_FAV ? "heart" : item.id === ALBUM_ID_KIDS ? "happy" : "people";
    return (
      <TouchableOpacity style={styles.storyItem} activeOpacity={0.8} onPress={() => handleOpenStory(item)} onLongPress={() => handleLongPressStory(item)} delayLongPress={500}>
        <LinearGradient colors={item.isSpecial ? ['#FFD700', '#FFA500'] : GRADIENTS.primary as any} style={styles.storyBorder}>
          <View style={styles.vinylWrapper}>
             <SpinningVinyl source={item.img || { uri: VINYL_PLACEHOLDER_URI }} size={64} rotate={item.isSpecial} onPress={undefined} />
             {!item.img && (<View style={styles.vinylCenterIconOverlay}><Ionicons name={icon as any} size={24} color="rgba(255,255,255,0.7)" /></View>)}
          </View>
        </LinearGradient>
        <Text style={styles.storyText} numberOfLines={1}>{item.title}</Text>
      </TouchableOpacity>
    );
  };

  // Otimização: Memoizado para evitar re-renders desnecessários
  const PostItem = React.memo(({ item }: { item: PostProps }) => {
    // --- LÓGICA DO DOUBLE TAP (NOVA) ---
    const likeScale = useRef(new Animated.Value(0)).current;
    const likeOpacity = useRef(new Animated.Value(0)).current;
    const lastTap = useRef<number | null>(null);

    const triggerLikeAnimation = useCallback(() => {
      Vibration.vibrate(50); // Feedback tátil
      handleLike(item.id);   // Ação de like

      likeScale.setValue(0.5);
      likeOpacity.setValue(1);

      Animated.parallel([
        Animated.spring(likeScale, { toValue: 1.2, friction: 3, useNativeDriver: true }),
        Animated.timing(likeOpacity, { toValue: 0, duration: 800, delay: 200, useNativeDriver: true }),
      ]).start();
    }, [item.id]);

    const handleDoubleTap = () => {
      const now = Date.now();
      const DOUBLE_PRESS_DELAY = 300;
      if (lastTap.current && (now - lastTap.current) < DOUBLE_PRESS_DELAY) {
        triggerLikeAnimation();
        lastTap.current = null;
      } else {
        lastTap.current = now;
      }
    };
    // ------------------------------------

    return (
      <View style={styles.postContainer}>
        <View style={styles.postHeader}>
          <View style={styles.postHeaderLeft}>
            {item.userAvatar ? <Image source={item.userAvatar} style={styles.postAvatarImage} /> : <Ionicons name="person-circle" size={36} color={COLORS.textSecondary} style={{ marginRight: 8 }} />}
            <Text style={styles.postUsername}>{item.user}</Text>
          </View>
          <TouchableOpacity style={{padding: 5}} onPress={() => handleOpenPostOptions(item)}><Ionicons name="ellipsis-horizontal" size={20} color={COLORS.textSecondary} /></TouchableOpacity>
        </View>
        
        {/* WRAPPER DO CLICK DUPLO */}
        <TouchableWithoutFeedback onPress={handleDoubleTap}>
          <View>
             {/* Imagem com tamanho definido fixo ajuda a FlatList a calcular layout */}
             <Image source={item.image} style={styles.postImage} resizeMode="cover" /> 
             
             {/* CORAÇÃO GIGANTE ANIMADO */}
             <Animated.View style={[styles.bigHeartContainer, { opacity: likeOpacity, transform: [{ scale: likeScale }] }]} pointerEvents="none">
                <Ionicons name="heart" size={100} color="#FFF" style={styles.shadowIcon} />
             </Animated.View>
          </View>
        </TouchableWithoutFeedback>

        <View style={styles.postActions}>
          <View style={styles.leftActions}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
                {/* O botão de coração pequeno também aciona a animação se não tiver likes ainda */}
                <TouchableOpacity style={styles.actionIcon} onPress={() => { item.likes === 0 ? triggerLikeAnimation() : handleLike(item.id) }}>
                    <Ionicons name="heart" size={28} color={item.likes > 0 ? "#FF4444" : COLORS.textPrimary} />
                </TouchableOpacity>
                {item.likes > 0 && <Text style={styles.likesCount}>{item.likes}</Text>}
            </View>
            <TouchableOpacity style={styles.actionIcon} onPress={() => handleDislike(item.id)}><Ionicons name="thumbs-down-outline" size={26} color={COLORS.textPrimary} /></TouchableOpacity>
          </View>
          <TouchableOpacity onPress={() => handleToggleFavorite(item.id)}><Ionicons name={item.isFavorite ? "bookmark" : "bookmark-outline"} size={26} color={item.isFavorite ? "#FFD700" : COLORS.textPrimary} /></TouchableOpacity>
        </View>
        <View style={styles.postInfo}>
          <Text style={styles.captionText}><Text style={styles.captionUsername}>{item.user} </Text>{item.caption}</Text>
          <Text style={styles.dateText}>{item.date}</Text>
        </View>
      </View>
    );
  });

  // Componente Header da Lista Principal
  const MainHeader = () => (
      <>
        <View style={styles.storiesContainer}>
            <FlatList 
                data={stories} 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                ListHeaderComponent={
                    <TouchableOpacity style={styles.storyItem} activeOpacity={0.8} onPress={handleNewStory}>
                        <View style={styles.addStoryBorder}><View style={styles.addStoryInner}><Ionicons name="add" size={32} color={COLORS.textPrimary} /></View></View>
                        <Text style={styles.storyText}>Novo</Text>
                    </TouchableOpacity>
                } 
                renderItem={renderStory} 
                keyExtractor={item => item.id} 
                contentContainerStyle={{ paddingLeft: 15 }} 
            />
        </View>
        <View style={styles.divider} />
      </>
  );

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
        <LinearGradient colors={['rgba(255,255,255,0.05)', 'transparent']} style={styles.emptyIconCircle}><Ionicons name="images-outline" size={50} color={COLORS.textSecondary} /></LinearGradient>
        <Text style={styles.emptyTitle}>Comece sua história</Text>
        <TouchableOpacity style={styles.btnPrimary} onPress={handleNewPost}><Text style={styles.btnPrimaryText}>Criar Primeira Publicação</Text></TouchableOpacity>
    </View>
  );


  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={handleNewPost}><Ionicons name="camera-outline" size={28} color={COLORS.textPrimary} /></TouchableOpacity>
        <Text style={styles.headerLogo}>Nossa História</Text>
        <TouchableOpacity style={styles.headerButton} onPress={handleHeartRain}>
            <Ionicons name={rainTimer > 0 ? "heart" : "heart-outline"} size={28} color={rainTimer > 0 ? "#FF4444" : COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* --- CORREÇÃO DE MEMÓRIA: Única FlatList para tudo --- */}
      <FlatList
        data={posts}
        renderItem={({ item }) => <PostItem item={item} />}
        keyExtractor={item => item.id}
        ListHeaderComponent={MainHeader}
        ListEmptyComponent={EmptyState}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
        initialNumToRender={2}
        maxToRenderPerBatch={2}
        windowSize={3}
        removeClippedSubviews={true} // Isso salva MUITA memória no Android
      />

      {/* Modais e Overlays (Mantidos iguais, só reorganizados no código) */}
      <HeartRainOverlay isRaining={rainTimer > 0} />
      
      {/* ... [MANTENHA OS OUTROS MODAIS IGUAIS AQUI: StoryViewer, CreatePost, Alert, etc] ... */}
      {/* STORY VIEWER */}
      <Modal visible={storyViewerVisible} animationType="fade" onRequestClose={() => setStoryViewerVisible(false)}>
        <View style={styles.storyViewerContainer}>
            <SafeAreaView style={{flex: 1}}>
                <View style={styles.storyProgressBarContainer}>
                    {activeStoryPosts.map((_, index) => (
                        <View key={index} style={[styles.storyProgressBar, { flex: 1, backgroundColor: index <= currentStoryIndex ? '#FFF' : 'rgba(255,255,255,0.3)' }]} />
                    ))}
                </View>
                <View style={styles.storyHeader}>
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                        {userProfile?.image ? <Image source={{uri: userProfile.image}} style={styles.storyUserImg} /> : <Ionicons name="person-circle" size={32} color="#FFF" />}
                        <Text style={styles.storyUserName}>{activeStory?.title || "Destaque"}</Text>
                    </View>
                    <TouchableOpacity onPress={() => setStoryViewerVisible(false)}><Ionicons name="close" size={32} color="#FFF" /></TouchableOpacity>
                </View>
                <View style={styles.storyImageContainer}>
                    <FlatList data={activeStoryPosts} horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyExtractor={item => item.id} onMomentumScrollEnd={(ev) => { const newIndex = Math.round(ev.nativeEvent.contentOffset.x / width); setCurrentStoryIndex(newIndex); }} renderItem={({item}) => (
                      <View style={{width: width, height: '100%', justifyContent: 'center', alignItems: 'center'}}>
                          <Image source={item.image} style={{width: width, height: height * 0.8, resizeMode: 'contain'}} />
                          {item.caption ? <View style={styles.storyCaptionOverlay}><Text style={styles.storyCaptionText}>{item.caption}</Text></View> : null}
                      </View>
                    )} />
                </View>
            </SafeAreaView>
        </View>
      </Modal>

      {/* MODAL CRIAÇÃO */}
      <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.dragIndicator} />
            <Text style={styles.modalTitle}>{isStoryMode ? 'Novo Destaque' : 'Nova Publicação'}</Text>
            {tempImage && <Image source={tempImage} style={styles.modalImagePreview} />}
            {!isStoryMode && (
                <>
                    <TextInput style={styles.input} placeholder="Legenda..." placeholderTextColor={COLORS.textSecondary} value={caption} onChangeText={setCaption} multiline />
                    <View style={styles.switchContainer}><Text style={styles.switchLabel}>Salvar nos Destaques?</Text><Switch onValueChange={setAddToHighlights} value={addToHighlights} /></View>
                </>
            )}
            {(isStoryMode || addToHighlights) && (
                <View style={styles.highlightOptionsContainer}>
                    <View style={styles.tabsContainer}>
                          <TouchableOpacity style={[styles.tabButton, highlightMode === 'existing' && styles.tabButtonActive]} onPress={() => setHighlightMode('existing')}><Text style={styles.tabText}>Existente</Text></TouchableOpacity>
                          <TouchableOpacity style={[styles.tabButton, highlightMode === 'new' && styles.tabButtonActive]} onPress={() => setHighlightMode('new')}><Text style={styles.tabText}>Novo</Text></TouchableOpacity>
                    </View>
                    {highlightMode === 'new' ? (
                        <>
                           <TextInput style={styles.inputTitle} placeholder="Nome do Álbum" placeholderTextColor={COLORS.textSecondary} value={highlightTitle} onChangeText={setHighlightTitle} />
                           <View style={[styles.switchContainer, { backgroundColor: 'transparent', padding: 0, marginTop: 10 }]}>
                                <Text style={styles.switchLabel}>Destaque Especial?</Text>
                                <Switch onValueChange={setIsNewAlbumSpecial} value={isNewAlbumSpecial} trackColor={{ false: "#767577", true: "#FFD700" }} thumbColor={isNewAlbumSpecial ? "#FFF" : "#f4f3f4"} />
                           </View>
                        </>
                    ) : (
                          <ScrollView horizontal>{stories.map(s => <TouchableOpacity key={s.id} style={[styles.selectorItem, selectedStoryId === s.id && styles.selectorItemActive]} onPress={() => setSelectedStoryId(s.id)}><Image source={s.img || {uri: VINYL_PLACEHOLDER_URI}} style={styles.selectorImage} /><Text style={styles.selectorText}>{s.title}</Text></TouchableOpacity>)}</ScrollView>
                    )}
                </View>
            )}
            <View style={styles.modalButtons}>
                <TouchableOpacity style={[styles.btnModal, styles.btnCancel]} onPress={() => setModalVisible(false)}><Text style={styles.btnText}>Cancelar</Text></TouchableOpacity>
                <TouchableOpacity style={[styles.btnModal, styles.btnConfirm]} onPress={handlePublish}><Text style={styles.btnText}>Publicar</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* OUTROS MODAIS PEQUENOS */}
      <Modal animationType="fade" transparent={true} visible={selectionModalVisible} onRequestClose={() => setSelectionModalVisible(false)}>
        <View style={styles.alertOverlay}>
          <View style={styles.alertBox}>
             <Text style={styles.alertTitle}>Nova Memória</Text>
             <View style={styles.alertOptionsRow}>
                <TouchableOpacity style={styles.alertOptionBtn} onPress={() => handleSelectOption('gallery')}><Ionicons name="images" size={32} color={COLORS.primary} /><Text style={styles.alertOptionText}>Galeria</Text></TouchableOpacity>
                <TouchableOpacity style={styles.alertOptionBtn} onPress={() => handleSelectOption('camera')}><Ionicons name="camera" size={32} color={COLORS.primary} /><Text style={styles.alertOptionText}>Câmera</Text></TouchableOpacity>
             </View>
             <TouchableOpacity style={styles.alertCancelBtn} onPress={() => setSelectionModalVisible(false)}><Text style={styles.alertCancelText}>Cancelar</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal animationType="slide" visible={internalGalleryVisible} onRequestClose={() => setInternalGalleryVisible(false)}>
         <View style={styles.internalGalleryContainer}>
            <TouchableOpacity style={{padding: 15}} onPress={() => setInternalGalleryVisible(false)}><Ionicons name="close" size={30} color="#FFF" /></TouchableOpacity>
            <FlatList data={posts} numColumns={3} renderItem={({item}) => <TouchableOpacity onPress={() => selectInternalImage(item.image)}><Image source={item.image} style={{width: width/3, height: width/3, margin:1}} /></TouchableOpacity>} />
         </View>
      </Modal>
      <Modal animationType="fade" transparent={true} visible={postOptionsVisible} onRequestClose={() => setPostOptionsVisible(false)}>
        <View style={styles.alertOverlay}>
            <View style={styles.alertBox}>
                <Text style={styles.alertTitle}>Opções da Memória</Text>
                <TouchableOpacity style={styles.optionListBtn} onPress={handleDownloadPost}><Ionicons name="download-outline" size={24} color={COLORS.primary} /><Text style={styles.optionListText}>Salvar na Galeria</Text></TouchableOpacity>
                <View style={{height: 1, backgroundColor: '#333', width: '100%', marginVertical: 5}} />
                <TouchableOpacity style={styles.optionListBtn} onPress={handleDeletePost}><Ionicons name="trash-outline" size={24} color="#FF4444" /><Text style={[styles.optionListText, {color: '#FF4444'}]}>Excluir Memória</Text></TouchableOpacity>
                <TouchableOpacity style={[styles.alertCancelBtn, {marginTop: 15}]} onPress={() => setPostOptionsVisible(false)}><Text style={styles.alertCancelText}>Cancelar</Text></TouchableOpacity>
            </View>
        </View>
      </Modal>
      <Modal animationType="fade" transparent={true} visible={alertState.visible} onRequestClose={closeAlert}>
        <View style={styles.customAlertOverlay}>
            <View style={styles.customAlertBox}>
                <View style={[styles.customAlertIcon, { borderColor: alertState.type === 'error' ? '#FF4444' : alertState.type === 'success' ? '#4CAF50' : alertState.type === 'sad' ? '#A0A0A0' : COLORS.primary }]}>
                    <Ionicons name={alertState.type === 'error' ? "alert" : alertState.type === 'success' ? "checkmark" : alertState.type === 'sad' ? "sad-outline" : "information"} size={32} color={alertState.type === 'error' ? '#FF4444' : alertState.type === 'success' ? '#4CAF50' : alertState.type === 'sad' ? '#A0A0A0' : COLORS.primary} />
                </View>
                <Text style={styles.customAlertTitle}>{alertState.title}</Text>
                <Text style={styles.customAlertMessage}>{alertState.message}</Text>
                <View style={styles.customAlertButtons}>
                    {alertState.showCancel && (<TouchableOpacity style={[styles.customAlertBtn, styles.customAlertBtnCancel]} onPress={closeAlert}><Text style={styles.customAlertBtnTextCancel}>Cancelar</Text></TouchableOpacity>)}
                    <TouchableOpacity style={[styles.customAlertBtn, styles.customAlertBtnConfirm]} onPress={() => { if(alertState.onConfirm) alertState.onConfirm(); closeAlert(); }}><Text style={styles.customAlertBtnTextConfirm}>OK</Text></TouchableOpacity>
                </View>
            </View>
        </View>
      </Modal>
    </View>
  );
}

// COMPONENTE DE CHUVA AJUSTADO (Para não explodir recursão se desmontar)
const HeartItem = React.memo(({ delay, isRaining }: { delay: number, isRaining: boolean }) => {
  const anim = useRef(new Animated.Value(-100)).current;
  const isRainingRef = useRef(isRaining);

  // Garante que o coração caia em lugares diferentes a cada loop
  const getRandomX = () => Math.floor(Math.random() * (width - 50));
  const [randomX, setRandomX] = useState(getRandomX()); 

  useEffect(() => {
    isRainingRef.current = isRaining;
    if (isRaining) startFall();
    else {
        anim.stopAnimation();
        anim.setValue(-100);
    }
  }, [isRaining]);

  const startFall = () => {
    if (!isRainingRef.current) return;
    
    // Atualiza posição X para não cair sempre em linha reta
    setRandomX(getRandomX());
    
    Animated.sequence([
      Animated.delay(delay), 
      Animated.timing(anim, {
        toValue: height + 100, 
        duration: 3000 + Math.random() * 2000,
        easing: Easing.linear,
        useNativeDriver: true, 
      })
    ]).start(({ finished }) => {
      if (finished && isRainingRef.current) {
        anim.setValue(-100);
        startFall(); 
      }
    });
  };

  return (
    <Animated.View style={{ position: 'absolute', left: randomX, transform: [{ translateY: anim }], zIndex: 9999, opacity: 0.8 }}>
      <Ionicons name="heart" size={30} color="#FF4444" />
    </Animated.View>
  );
});

const HeartRainOverlay = React.memo(({ isRaining }: { isRaining: boolean }) => {
  // Se não estiver chovendo, não renderiza nada para economizar RAM
  if (!isRaining) return null;
  
  // Reduzi para 15 corações para aliviar a GPU em celulares mais fracos
  const hearts = Array.from({ length: 15 }).map((_, i) => (
    <HeartItem key={i} delay={Math.random() * 2000} isRaining={isRaining} />
  ));

  return <View style={StyleSheet.absoluteFillObject} pointerEvents="none">{hearts}</View>;
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: Platform.OS === 'android' ? 40 : 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#222' },
  headerLogo: { fontSize: 22, fontWeight: 'bold', fontStyle: 'italic', color: COLORS.textPrimary },
  headerButton: { padding: 5 },
  storiesContainer: { paddingVertical: 15, minHeight: 110, justifyContent: 'center' },
  storyItem: { alignItems: 'center', marginRight: 16, width: 80 },
  storyBorder: { width: 74, height: 74, borderRadius: 37, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  addStoryBorder: { width: 74, height: 74, borderRadius: 37, justifyContent: 'center', alignItems: 'center', marginBottom: 6, borderWidth: 2, borderColor: COLORS.textSecondary, borderStyle: 'dashed' },
  addStoryInner: { width: 66, height: 66, borderRadius: 33, backgroundColor: '#222', justifyContent: 'center', alignItems: 'center' },
  vinylWrapper: { backgroundColor: COLORS.background, borderRadius: 50, padding: 3, justifyContent: 'center', alignItems: 'center' },
  vinylCenterIconOverlay: { position: 'absolute', width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  storyText: { color: COLORS.textPrimary, fontSize: 11, fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#222' },
  feedContainer: { marginTop: 0, minHeight: 300 },
  postContainer: { marginBottom: 30 },
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 10 },
  postHeaderLeft: { flexDirection: 'row', alignItems: 'center' },
  postAvatarImage: { width: 36, height: 36, borderRadius: 18, marginRight: 10, borderWidth: 1, borderColor: '#333' },
  postUsername: { color: COLORS.textPrimary, fontWeight: 'bold', fontSize: 14 },
  postImage: { width: width, height: width, resizeMode: 'cover' },
  postActions: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 12 },
  leftActions: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  actionIcon: {},
  likesCount: { color: COLORS.textPrimary, fontWeight: 'bold', marginLeft: 6, fontSize: 14 },
  postInfo: { paddingHorizontal: 12 },
  captionText: { color: COLORS.textPrimary, fontSize: 14, lineHeight: 20 },
  captionUsername: { fontWeight: 'bold' },
  dateText: { color: COLORS.textSecondary, fontSize: 11, marginTop: 6, opacity: 0.7, textTransform: 'uppercase' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingTop: 60, paddingHorizontal: 30 },
  emptyIconCircle: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#333' },
  emptyTitle: { color: COLORS.textPrimary, fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  btnPrimary: { backgroundColor: COLORS.primary, paddingVertical: 14, paddingHorizontal: 24, borderRadius: 30 },
  btnPrimaryText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#181818', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 20, paddingBottom: 40, maxHeight: '90%' },
  dragIndicator: { width: 40, height: 4, backgroundColor: '#444', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  modalImagePreview: { width: 120, height: 120, borderRadius: 12, marginBottom: 20, alignSelf: 'center', resizeMode: 'cover', borderWidth: 1, borderColor: '#333' },
  input: { backgroundColor: '#2A2A2A', color: COLORS.textPrimary, borderRadius: 12, padding: 14, marginBottom: 20, fontSize: 16, minHeight: 60 },
  inputTitle: { backgroundColor: '#2A2A2A', color: COLORS.textPrimary, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 10 },
  switchContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, backgroundColor: '#222', padding: 15, borderRadius: 12 },
  switchLabel: { color: COLORS.textPrimary, fontSize: 15 },
  highlightOptionsContainer: { marginBottom: 20, backgroundColor: '#222', padding: 16, borderRadius: 12 },
  tabsContainer: { flexDirection: 'row', marginBottom: 15, backgroundColor: '#333', borderRadius: 8, padding: 3 },
  tabButton: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6 },
  tabButtonActive: { backgroundColor: '#555' },
  tabText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 13 },
  selectorItem: { marginRight: 15, alignItems: 'center', width: 64, opacity: 0.5 },
  selectorItemActive: { opacity: 1 },
  selectorImage: { width: 56, height: 56, borderRadius: 28, marginBottom: 6, borderWidth: 1, borderColor: '#444' },
  selectorText: { color: COLORS.textPrimary, fontSize: 11, textAlign: 'center' },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, gap: 15 },
  btnModal: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center' },
  btnCancel: { backgroundColor: '#333' },
  btnConfirm: { backgroundColor: COLORS.primary },
  btnText: { color: '#FFF', fontSize: 16 },
  alertOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  alertBox: { backgroundColor: '#1E1E1E', width: '85%', borderRadius: 25, padding: 25, alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  alertTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.textPrimary, marginBottom: 20 },
  alertOptionsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginBottom: 20 },
  alertOptionBtn: { alignItems: 'center', gap: 10 },
  alertOptionText: { color: COLORS.textPrimary, fontWeight: '600' },
  alertCancelBtn: { paddingVertical: 12, width: '100%', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#333', marginTop: 10 },
  alertCancelText: { color: '#FF4444', fontSize: 16 },
  optionListBtn: { flexDirection: 'row', alignItems: 'center', width: '100%', paddingVertical: 15, paddingHorizontal: 10, gap: 15 },
  optionListText: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '500' },
  internalGalleryContainer: { flex: 1, backgroundColor: '#000', paddingTop: Platform.OS === 'android' ? 40 : 50 },
  customAlertOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center', padding: 30 },
  customAlertBox: { backgroundColor: '#1E1E1E', width: '100%', borderRadius: 20, padding: 25, alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  customAlertIcon: { width: 60, height: 60, borderRadius: 30, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  customAlertTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  customAlertMessage: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', marginBottom: 25, lineHeight: 20 },
  customAlertButtons: { flexDirection: 'row', gap: 10, width: '100%' },
  customAlertBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  customAlertBtnCancel: { backgroundColor: '#333' },
  customAlertBtnConfirm: { backgroundColor: COLORS.primary },
  customAlertBtnTextCancel: { color: COLORS.textPrimary, fontWeight: '500' },
  customAlertBtnTextConfirm: { color: '#FFF', fontWeight: 'bold' },
  storyViewerContainer: { flex: 1, backgroundColor: '#000' },
  storyProgressBarContainer: { flexDirection: 'row', gap: 5, paddingHorizontal: 10, marginTop: Platform.OS === 'android' ? 10 : 0, marginBottom: 15 },
  storyProgressBar: { height: 3, borderRadius: 2 },
  storyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, marginBottom: 20 },
  storyUserImg: { width: 32, height: 32, borderRadius: 16, marginRight: 10 },
  storyUserName: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  storyImageContainer: { flex: 1, justifyContent: 'center' },
  storyCaptionOverlay: { position: 'absolute', bottom: 50, left: 0, right: 0, alignItems: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.3)' },
  storyCaptionText: { color: '#FFF', fontSize: 16, textAlign: 'center' },
  bigHeartContainer: {
    position: 'absolute',
    top: 0, bottom: 0, left: 0, right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    elevation: 10,
  },
  shadowIcon: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 5
  }
});