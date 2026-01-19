import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import * as MediaLibrary from 'expo-media-library';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  FlatList,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// SEU COMPONENTE DE VINIL (Certifique-se que o caminho está correto)
import { SpinningVinyl } from 'cade/components/SpinningVinyl';
import { COLORS, GRADIENTS } from 'cade/constants/themes';

const { width, height } = Dimensions.get('window');

// IDs fixos
const ALBUM_ID_FAV = 'album_fav';
const ALBUM_ID_US = 'album_us';
const ALBUM_ID_KIDS = 'album_kids';
const VINYL_PLACEHOLDER_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

// --- INTERFACES ---
interface StoryProps {
  id: string;
  title: string;
  img: any; 
  isSpecial: boolean; 
}

interface PostProps {
  id: string;
  user: string;
  userAvatar: any;
  image: any;
  likes: number; 
  caption: string;
  date: string;
  isFavorite: boolean;
  albumIds: string[]; 
}

interface UserProfile {
  name: string;
  image: string;
}

interface AlertState {
  visible: boolean;
  title: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'sad'; 
  onConfirm?: () => void;
  showCancel?: boolean;
}

export default function FeedScreen() {

  // Chuva de Corações
  const [rainTimer, setRainTimer] = useState(0);

  // EFEITO DO TIMER (Contagem Regressiva)
  useEffect(() => {
    if (rainTimer > 0) {
      const interval = setInterval(() => {
        setRainTimer(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [rainTimer]);

  // FUNÇÃO QUE DISPARA A CHUVA (Acumulativa)
  const handleHeartRain = () => {
    setRainTimer(prev => prev + 3); // Apenas adiciona 3 segundos sem interromper com aviso
  };
  
  // --- ESTADOS ---
  const [stories, setStories] = useState<StoryProps[]>([]);
  const [posts, setPosts] = useState<PostProps[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Modais
  const [selectionModalVisible, setSelectionModalVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [internalGalleryVisible, setInternalGalleryVisible] = useState(false);
  const [postOptionsVisible, setPostOptionsVisible] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostProps | null>(null);

  // Story Viewer
  const [storyViewerVisible, setStoryViewerVisible] = useState(false);
  const [activeStory, setActiveStory] = useState<StoryProps | null>(null);
  const [activeStoryPosts, setActiveStoryPosts] = useState<PostProps[]>([]);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);

  // Alerta
  const [alertState, setAlertState] = useState<AlertState>({
    visible: false, title: '', message: '', type: 'info'
  });

  // Edição
  const [tempImage, setTempImage] = useState<any>(null);
  const [caption, setCaption] = useState('');
  const [isStoryMode, setIsStoryMode] = useState(false); 
  const [addToHighlights, setAddToHighlights] = useState(false);
  const [highlightMode, setHighlightMode] = useState<'new' | 'existing'>('existing');
  const [highlightTitle, setHighlightTitle] = useState('');
  const [isNewAlbumSpecial, setIsNewAlbumSpecial] = useState(false); 
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);

  // Permissões
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();

  const showAlert = (title: string, message: string, type: 'info'|'success'|'error'|'sad' = 'info', onConfirm?: () => void, showCancel = false) => {
    setAlertState({ visible: true, title, message, type, onConfirm, showCancel });
  };
  const closeAlert = () => setAlertState(prev => ({ ...prev, visible: false }));

  // --- CARREGAMENTO INICIAL ---
  useEffect(() => {
    const loadAllData = async () => {
      try {
        const savedPosts = await AsyncStorage.getItem('@cade_posts');
        const savedStories = await AsyncStorage.getItem('@cade_stories');
        const savedProfile = await AsyncStorage.getItem('@user_profile');

        if (savedPosts) {
            const parsedPosts = JSON.parse(savedPosts);
            const migratedPosts = parsedPosts.map((p: any) => ({ ...p, albumIds: p.albumIds || [] }));
            setPosts(migratedPosts);
        }
        
        let loadedStories: StoryProps[] = [];
        if (savedStories) loadedStories = JSON.parse(savedStories);

        const defaultAlbums = [
            { id: ALBUM_ID_FAV, title: 'Favoritos', img: null, isSpecial: true }, 
            { id: ALBUM_ID_US, title: 'Nós', img: null, isSpecial: false },
            { id: ALBUM_ID_KIDS, title: 'Nossos Filhos', img: null, isSpecial: false },
        ];

        let finalStories = [...loadedStories];
        defaultAlbums.forEach(defaultAlbum => {
            const exists = finalStories.find(s => s.id === defaultAlbum.id);
            if (!exists) finalStories.push(defaultAlbum);
        });

        const sortOrder = [ALBUM_ID_FAV, ALBUM_ID_US, ALBUM_ID_KIDS];
        finalStories.sort((a, b) => {
            const indexA = sortOrder.indexOf(a.id);
            const indexB = sortOrder.indexOf(b.id);
            if (indexA !== -1 && indexB !== -1) return indexA - indexB;
            if (indexA !== -1) return -1;
            if (indexB !== -1) return 1;
            return 0;
        });

        setStories(finalStories);
        
        if (savedProfile) {
            const parsedProfile = JSON.parse(savedProfile);
            setUserProfile({ name: parsedProfile.name || 'Usuário', image: parsedProfile.image || null });
        }
      } catch (e) {
        console.log("Erro ao carregar dados:", e);
      } finally {
        setIsLoaded(true);
      }
    };
    if (!mediaPermission?.granted) requestMediaPermission();
    loadAllData();
  }, []);

  // --- PERSISTÊNCIA ---
  useEffect(() => { if (isLoaded) AsyncStorage.setItem('@cade_posts', JSON.stringify(posts)); }, [posts, isLoaded]);
  useEffect(() => { if (isLoaded) AsyncStorage.setItem('@cade_stories', JSON.stringify(stories)); }, [stories, isLoaded]);

  // --- DELETE POST E ATUALIZA CAPAS ---
  const handleDeletePost = () => {
    if (!selectedPost) return;
    setPostOptionsVisible(false);
    
    showAlert(
        "Tem certeza?", 
        "Essa memória será apagada permanentemente.", 
        "error", 
        () => {
            const updatedPosts = posts.filter(p => p.id !== selectedPost.id);
            setPosts(updatedPosts);
            
            const updatedStories = stories.map(story => {
                let remainingAlbumPosts: PostProps[] = [];

                if (story.id === ALBUM_ID_FAV) {
                    remainingAlbumPosts = updatedPosts.filter(p => p.isFavorite);
                } else {
                    remainingAlbumPosts = updatedPosts.filter(p => p.albumIds && p.albumIds.includes(story.id));
                }

                // Verifica se a capa atual é a foto que está sendo excluída
                const isCurrentCoverDeleted = story.img === selectedPost.image || (story.img?.uri && story.img.uri === selectedPost.image?.uri);
                
                if (isCurrentCoverDeleted) {
                    if (remainingAlbumPosts.length > 0) {
                        return { ...story, img: remainingAlbumPosts[0].image };
                    } else {
                        return { ...story, img: null };
                    }
                }
                return story;
            });

            setStories(updatedStories);
        }, 
        true
    );
  };

  // --- STORY VIEWER ---
  const handleOpenStory = (story: StoryProps) => {
      let filteredPosts: PostProps[] = [];
      if (story.id === ALBUM_ID_FAV) filteredPosts = posts.filter(p => p.isFavorite);
      else filteredPosts = posts.filter(p => p.albumIds && p.albumIds.includes(story.id));

      if (filteredPosts.length === 0) {
          if (story.img) showAlert(story.title, "Não há fotos vinculadas a este álbum no momento.", "info");
          else showAlert(story.title, "Este álbum está vazio.", "info");
          return;
      }
      setActiveStoryPosts(filteredPosts); 
      setActiveStory(story);
      setCurrentStoryIndex(0);
      setStoryViewerVisible(true);
  };

  const handleLongPressStory = (story: StoryProps) => {
      if ([ALBUM_ID_FAV, ALBUM_ID_US, ALBUM_ID_KIDS].includes(story.id)) return; 
      showAlert("Excluir Destaque", `Deseja apagar o álbum "${story.title}"? As fotos continuarão no feed.`, "error", () => {
          const updatedStories = stories.filter(s => s.id !== story.id);
          setStories(updatedStories);
      }, true);
  };

  // --- PUBLISH ---
  const handlePublish = () => {
    const newId = Date.now().toString();
    const currentDate = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
    const user = userProfile?.name || 'User';
    const avatar = userProfile?.image ? { uri: userProfile.image } : null;

    let targetAlbumIds: string[] = [];
    let finalStoryIdToSave = selectedStoryId;

    if ((isStoryMode || addToHighlights) && highlightMode === 'new') {
        const title = highlightTitle.trim() || 'Momentos';
        const newStoryId = Date.now().toString() + "_story";
        // AQUI ESTÁ A LÓGICA QUE USA O isNewAlbumSpecial
        const newStory: StoryProps = { id: newStoryId, title, img: tempImage, isSpecial: isNewAlbumSpecial };
        setStories([...stories, newStory]);
        finalStoryIdToSave = newStoryId;
    } else if ((isStoryMode || addToHighlights) && highlightMode === 'existing' && selectedStoryId) {
        setStories(stories.map(s => s.id === selectedStoryId ? { ...s, img: tempImage } : s));
    }

    if (finalStoryIdToSave && (isStoryMode || addToHighlights)) targetAlbumIds.push(finalStoryIdToSave);

    const newPost: PostProps = {
        id: newId, user, userAvatar: avatar, image: tempImage, likes: 0, caption: isStoryMode ? "" : caption, date: currentDate, isFavorite: false, albumIds: targetAlbumIds 
    };

    setPosts([newPost, ...posts]);
    if (isStoryMode) showAlert("Salvo no Destaque!", "Sua memória foi guardada. Te amo!", "success");

    setCaption(''); setHighlightTitle(''); setAddToHighlights(false); setSelectedStoryId(null);
    setHighlightMode('existing'); setIsNewAlbumSpecial(false); setTempImage(null); setModalVisible(false);
  };

  // --- OUTROS HANDLERS ---
  const handleToggleFavorite = (postId: string) => {
    let isNowFavorite = false;
    let postImage: any = null;
    const updatedPosts = posts.map(post => {
        if (post.id === postId) {
            isNowFavorite = !post.isFavorite;
            postImage = post.image;
            return { ...post, isFavorite: isNowFavorite };
        }
        return post;
    });
    setPosts(updatedPosts);
    setStories(prevStories => prevStories.map(story => {
        if (story.id === ALBUM_ID_FAV) {
            if (isNowFavorite) return { ...story, img: postImage };
            else {
                const remainingFavorites = updatedPosts.filter(p => p.isFavorite && p.id !== postId);
                return { ...story, img: remainingFavorites.length > 0 ? remainingFavorites[0].image : null };
            }
        }
        return story;
    }));
  };

  const handleOpenPostOptions = (post: PostProps) => { setSelectedPost(post); setPostOptionsVisible(true); };
  const handleDownloadPost = async () => {
    if (!selectedPost) return;
    if (!mediaPermission?.granted) { const p = await requestMediaPermission(); if (!p.granted) return; }
    try { await MediaLibrary.createAssetAsync(selectedPost.image.uri || selectedPost.image); setPostOptionsVisible(false); showAlert("Salvo!", "Foto salva na galeria.", "success"); } catch (e) { showAlert("Erro", "Falha ao salvar.", "error"); }
  };
  const handleLike = (postId: string) => { setPosts(posts.map(p => p.id === postId ? { ...p, likes: p.likes + 1 } : p)); };
  const handleDislike = (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (post && post.likes <= 0) return showAlert("Que pena...", "Você não gostou dessa foto, mô? 😢", "sad");
    const updated = posts.map(p => {
        if (p.id === postId) {
            const n = p.likes - 1;
            if (n === 0) setTimeout(() => showAlert("Likes zerados", "Foto impopular hoje... 😔", "sad"), 500);
            return { ...p, likes: n };
        }
        return p;
    });
    setPosts(updated);
  };
  const handleNewPost = () => { setIsStoryMode(false); setSelectionModalVisible(true); };
  const handleSelectOption = (source: 'camera'|'gallery') => { setSelectionModalVisible(false); setTimeout(() => pickImage(source), 300); };
  const pickImage = async (source: 'camera' | 'gallery') => {
    let result;
    if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if(!perm.granted) return showAlert("Erro", "Sem permissão", "error");
        result = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 1 });
    } else {
        result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 1 });
    }
    if (!result.canceled) { setTempImage({ uri: result.assets[0].uri }); setAddToHighlights(false); setIsNewAlbumSpecial(false); setModalVisible(true); }
  };
  const handleNewStory = () => { if (posts.length === 0) return showAlert("Álbum vazio", "Crie um post primeiro.", "info"); setIsStoryMode(true); setInternalGalleryVisible(true); };
  const selectInternalImage = (img: any) => { setTempImage(img); setInternalGalleryVisible(false); setAddToHighlights(true); setHighlightMode('existing'); setModalVisible(true); };

  // --- RENDERIZADORES ---
  const renderStory = ({ item }: { item: StoryProps }) => {
    const hasImage = item.img != null;
    const vinylSource = hasImage ? item.img : { uri: VINYL_PLACEHOLDER_URI };
    let icon = "people"; if (item.id === ALBUM_ID_FAV) icon = "heart"; if (item.id === ALBUM_ID_KIDS) icon = "happy";
    return (
      <TouchableOpacity style={styles.storyItem} activeOpacity={0.8} onPress={() => handleOpenStory(item)} onLongPress={() => handleLongPressStory(item)} delayLongPress={500}>
        <LinearGradient colors={item.isSpecial ? ['#FFD700', '#FFA500', '#B8860B'] : GRADIENTS.primary as any} style={styles.storyBorder}>
          <View style={styles.vinylWrapper}>
             <SpinningVinyl source={vinylSource} size={64} rotate={item.isSpecial} onPress={undefined} />
             {!hasImage && (<View style={styles.vinylCenterIconOverlay}><Ionicons name={icon as any} size={24} color="rgba(255,255,255,0.7)" /></View>)}
          </View>
        </LinearGradient>
        <Text style={styles.storyText} numberOfLines={1}>{item.title}</Text>
      </TouchableOpacity>
    );
  };

  const renderPost = ({ item }: { item: PostProps }) => (
    <View style={styles.postContainer}>
      <View style={styles.postHeader}>
        <View style={styles.postHeaderLeft}>
          {item.userAvatar ? <Image source={item.userAvatar} style={styles.postAvatarImage} /> : <Ionicons name="person-circle" size={36} color={COLORS.textSecondary} style={{ marginRight: 8 }} />}
          <Text style={styles.postUsername}>{item.user}</Text>
        </View>
        <TouchableOpacity style={{padding: 5}} onPress={() => handleOpenPostOptions(item)}><Ionicons name="ellipsis-horizontal" size={20} color={COLORS.textSecondary} /></TouchableOpacity>
      </View>
      <Image source={item.image} style={styles.postImage} />
      <View style={styles.postActions}>
        <View style={styles.leftActions}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <TouchableOpacity style={styles.actionIcon} onPress={() => handleLike(item.id)}><Ionicons name="heart" size={28} color={item.likes > 0 ? "#FF4444" : COLORS.textPrimary} /></TouchableOpacity>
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.storiesContainer}>
            <FlatList data={stories} horizontal showsHorizontalScrollIndicator={false} ListHeaderComponent={<TouchableOpacity style={styles.storyItem} activeOpacity={0.8} onPress={handleNewStory}><View style={styles.addStoryBorder}><View style={styles.addStoryInner}><Ionicons name="add" size={32} color={COLORS.textPrimary} /></View></View><Text style={styles.storyText}>Novo</Text></TouchableOpacity>} renderItem={renderStory} keyExtractor={item => item.id} contentContainerStyle={{ paddingLeft: 15 }} />
        </View>
        <View style={styles.divider} />
        <View style={styles.feedContainer}>
          {posts.length === 0 ? (
            <View style={styles.emptyContainer}>
                <LinearGradient colors={['rgba(255,255,255,0.05)', 'transparent']} style={styles.emptyIconCircle}><Ionicons name="images-outline" size={50} color={COLORS.textSecondary} /></LinearGradient>
                <Text style={styles.emptyTitle}>Comece sua história</Text>
                <TouchableOpacity style={styles.btnPrimary} onPress={handleNewPost}><Text style={styles.btnPrimaryText}>Criar Primeira Publicação</Text></TouchableOpacity>
            </View>
          ) : posts.map((item) => <View key={item.id}>{renderPost({ item })}</View>)}
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>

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

      {/* MODAIS (Criação/Opções) */}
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
                           {/* AQUI ESTÁ A OPÇÃO RESTAURADA */}
                           <View style={[styles.switchContainer, { backgroundColor: 'transparent', padding: 0, marginTop: 10 }]}>
                                <Text style={styles.switchLabel}>Destaque Especial?</Text>
                                <Switch 
                                    onValueChange={setIsNewAlbumSpecial} 
                                    value={isNewAlbumSpecial} 
                                    trackColor={{ false: "#767577", true: "#FFD700" }}
                                    thumbColor={isNewAlbumSpecial ? "#FFF" : "#f4f3f4"}
                                />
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
      <HeartRainOverlay isRaining={rainTimer > 0} />
    </View>
  );
}


const HeartItem = ({ delay, isRaining }: { delay: number, isRaining: boolean }) => {
  const [anim] = useState(new Animated.Value(-100)); // Começa mais acima
  const isRainingRef = useRef(isRaining); // Ref para acessar o valor atual dentro do callback da animação
  const isAnimating = useRef(false); // Evita iniciar múltiplas animações sobrepostas

  // Mantém a Ref sincronizada com a prop
  useEffect(() => {
    isRainingRef.current = isRaining;
    if (isRaining && !isAnimating.current) {
      startFall();
    }
  }, [isRaining]);

  const randomX = Math.floor(Math.random() * (width - 50));
  const duration = 3000 + Math.random() * 2000; // Mais suave

  const startFall = () => {
    isAnimating.current = true;

    Animated.sequence([
      Animated.delay(delay), // Espera um pouco (aleatório)
      Animated.timing(anim, {
        toValue: height + 100, // Cai até o final
        duration: duration,
        easing: Easing.linear,
        useNativeDriver: true, 
      })
    ]).start(({ finished }) => {
      if (finished) {
        // AQUI É O PULO DO GATO:
        // Só reinicia lá em cima se ainda estiver "chovendo"
        if (isRainingRef.current) {
          anim.setValue(-100);
          startFall(); // Recursividade: chama a si mesmo
        } else {
          isAnimating.current = false; // Parou de chover, libera a flag
          // O coração continua lá embaixo (fora da tela) até a próxima chuva
        }
      }
    });
  };

  return (
    <Animated.View style={{ 
      position: 'absolute', 
      left: randomX, 
      transform: [{ translateY: anim }], 
      zIndex: 9999,
      opacity: 0.8
    }}>
      <Ionicons name="heart" size={30} color="#FF4444" />
    </Animated.View>
  );
};

const HeartRainOverlay = ({ isRaining }: { isRaining: boolean }) => {
  // Cria 30 corações para ficar mais preenchido
  const hearts = Array.from({ length: 30 }).map((_, i) => (
    <HeartItem key={i} delay={Math.random() * 3000} isRaining={isRaining} />
  ));

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {hearts}
    </View>
  );
};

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
});