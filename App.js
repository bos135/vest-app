import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, TextInput,
  useWindowDimensions, SafeAreaView, Modal, Alert, Image, ScrollView, ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { THEMES, INITIAL_POSTS, INITIAL_REELS, INITIAL_CHATS } from './data';
import ProfileScreen from './ProfileScreen';
import { ChatsScreen } from './MarketAndChats';
import FeedScreen from './FeedScreen';

export default function App() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  // Загружаем шрифт иконок
  const [fontsLoaded] = useFonts({ ...Ionicons.font });
  const [fontError, setFontError] = useState(false);

  // Защита от вечной загрузки: если через 3 секунды шрифт не загрузился — запускаем приложение как есть
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!fontsLoaded) setFontError(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  const [isDark, setIsDark] = useState(true);
  const theme = isDark ? THEMES.dark : THEMES.light;

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phone, setPhone] = useState('+7 ');
  const [codeSent, setCodeSent] = useState(false);

  const [tab, setTab] = useState('posts');
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [reels, setReels] = useState(INITIAL_REELS);
  const [hideBottomBar, setHideBottomBar] = useState(false);

  const [chats, setChats] = useState(() =>
    INITIAL_CHATS.map((c, idx) => ({
      ...c,
      username: idx === 0 ? '@vest_creator' : idx === 1 ? '@vip_club' : '@alex_design',
      pinned: false,
      muted: false,
      archived: false,
      unread: false,
    }))
  );

  const [msgs, setMsgs] = useState({
    c1: [{ id: '1', text: 'Добро пожаловать в Vest!', time: '12:00', me: true }],
    c2: [{ id: '2', text: 'Закрытый чат держателей Vest', time: '11:45', me: false }],
    c3: [{ id: '3', text: 'Привет! Как дела с приложением?', time: 'Вчера', me: false }],
  });

  const [stories, setStories] = useState([]);

  const addStory = (story) => {
    setStories((prev) => [
      { ...story, id: `s_${Date.now()}`, isOwn: true, author: 'vest_creator' },
      ...prev,
    ]);
  };

  const [createModal, setCreateModal] = useState(false);
  const [postText, setPostText] = useState('');
  const [postType, setPostType] = useState('Фото');
  const [mediaUri, setMediaUri] = useState(null);
  const [mediaType, setMediaType] = useState(null);

  // Если шрифты не загрузились и время вышло — всё равно показываем приложение
  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0A0E14', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#5B9DF9" />
        <Text style={{ color: '#7A8698', marginTop: 16 }}>Загрузка...</Text>
      </View>
    );
  }

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: theme.bg }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <View style={[styles.authBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.logo, { color: theme.text }]}>Vest</Text>
          <Text style={[styles.sub, { color: theme.textSec }]}>Вход по номеру телефона</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          />
          {codeSent ? (
            <TextInput
              placeholder="Код из SMS (1234)"
              placeholderTextColor={theme.textSec}
              keyboardType="number-pad"
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />
          ) : null}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.primary }]}
            onPress={() => {
              if (!codeSent) {
                setCodeSent(true);
                Alert.alert('SMS код', 'Ваш код: 1234');
              } else {
                setIsLoggedIn(true);
              }
            }}
          >
            <Text style={[styles.btnText, { color: theme.bg }]}>{codeSent ? 'Войти в Vest' : 'Получить код'}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const togglePostLike = (id) => {
    setPosts(posts.map((p) => (p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p)));
  };

  const toggleReelLike = (id) => {
    setReels(reels.map((r) => (r.id === id ? { ...r, liked: !r.liked, likes: r.liked ? r.likes - 1 : r.likes + 1 } : r)));
  };

  const applyReaction = (reactions, emoji) => {
    const next = { ...(reactions || {}) };
    const current = next.me;
    if (current === emoji) {
      const cnt = Math.max(0, (next[emoji] || 1) - 1);
      if (cnt === 0) delete next[emoji];
      else next[emoji] = cnt;
      next.me = null;
    } else {
      if (current && next[current]) {
        const cnt = Math.max(0, next[current] - 1);
        if (cnt === 0) delete next[current];
        else next[current] = cnt;
      }
      next[emoji] = (next[emoji] || 0) + 1;
      next.me = emoji;
    }
    return next;
  };

  const togglePostReaction = (postId, emoji) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, reactions: applyReaction(p.reactions, emoji) } : p
      )
    );
  };

  const toggleReelReaction = (reelId, emoji) => {
    setReels((prev) =>
      prev.map((r) =>
        r.id === reelId ? { ...r, reactions: applyReaction(r.reactions, emoji) } : r
      )
    );
  };

  const toggleMessageReaction = (chatId, messageId, emoji) => {
    setMsgs((prev) => {
      const list = prev[chatId] || [];
      return {
        ...prev,
        [chatId]: list.map((m) =>
          m.id === messageId ? { ...m, reactions: applyReaction(m.reactions, emoji) } : m
        ),
      };
    });
  };

  const handleShareToChat = (chatId, item) => {
    setChats((prev) => {
      if (prev.find((c) => c.id === chatId)) return prev;
      return [
        {
          id: chatId,
          name: `Чат ${chatId}`,
          folder: 'personal',
          lastMsg: 'Новый чат',
          time: 'сейчас',
          isNft: false,
          username: '@user',
          pinned: false,
          muted: false,
          archived: false,
          unread: false,
        },
        ...prev,
      ];
    });

    const now = new Date();
    const timeStr = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    const msg = {
      id: `m_${Date.now()}`,
      time: timeStr,
      me: true,
      sharedPost: item,
    };
    setMsgs((prev) => ({ ...prev, [chatId]: [...(prev[chatId] || []), msg] }));
    setTab('chats');
  };

  const pickMedia = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Нет доступа', 'Разрешите доступ к галерее в настройках.');
        return;
      }
      const isVideoType = postType === 'Видео' || postType === 'Рилс';
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: isVideoType
          ? ImagePicker.MediaTypeOptions.Videos
          : ImagePicker.MediaTypeOptions.Images,
        quality: 0.9,
        videoMaxDuration: 60,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      setMediaUri(asset.uri);
      setMediaType(asset.type || (isVideoType ? 'video' : 'image'));
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось открыть галерею: ' + (e.message || ''));
    }
  };

  const publish = () => {
    if (!postText.trim() && !mediaUri) {
      Alert.alert('Пусто', 'Добавьте описание или выберите медиа.');
      return;
    }
    const id = Date.now().toString();
    if (postType === 'Рилс') {
      setReels([{
        id,
        author: '@vest_creator',
        title: postText.trim() || 'Новый рилс',
        views: '1',
        likes: 0,
        liked: false,
        reactions: {},
        bg: '#0F766E',
        mediaUri,
        mediaType,
      }, ...reels]);
      setTab('reels');
    } else {
      setPosts([{
        id,
        author: 'vest_creator',
        type: postType,
        caption: postText.trim() || 'Новая публикация',
        likes: 0,
        liked: false,
        reactions: {},
        color: '#2563EB',
        mediaUri,
        mediaType,
      }, ...posts]);
      setTab('posts');
    }
    setPostText('');
    setMediaUri(null);
    setMediaType(null);
    setCreateModal(false);
  };

  const closeCreate = () => {
    setPostText('');
    setMediaUri(null);
    setMediaType(null);
    setCreateModal(false);
  };

  const tabs = [
    { key: 'posts', label: 'Главная', icon: 'home', iconOutline: 'home-outline' },
    { key: 'reels', label: 'Рилсы', icon: 'play-circle', iconOutline: 'play-circle-outline' },
    { key: 'chats', label: 'Чаты', icon: 'chatbubble-ellipses', iconOutline: 'chatbubble-ellipses-outline' },
    { key: 'profile', label: 'Профиль', icon: 'person', iconOutline: 'person-outline' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={{ flex: 1 }}>
        {(tab === 'posts' || tab === 'reels') && (
          <FeedScreen
            theme={theme}
            feedMode={tab === 'reels' ? 'reels' : 'posts'}
            setFeedMode={(m) => setTab(m === 'reels' ? 'reels' : 'posts')}
            posts={posts} reels={reels}
            onTogglePostLike={togglePostLike} onToggleReelLike={toggleReelLike}
            onShareToChat={handleShareToChat}
            stories={stories}
            onAddStory={addStory}
            onTogglePostReaction={togglePostReaction}
            onToggleReelReaction={toggleReelReaction}
            onReelsModeChange={setHideBottomBar}
          />
        )}
        {tab === 'chats' && (
          <ChatsScreen
            theme={theme} isTablet={isTablet} posts={posts}
            chats={chats} setChats={setChats}
            msgs={msgs} setMsgs={setMsgs}
            onToggleMessageReaction={toggleMessageReaction}
          />
        )}
        {tab === 'profile' && (
          <ProfileScreen
            theme={theme} isDark={isDark} setIsDark={setIsDark} phone={phone}
            onLogout={() => setIsLoggedIn(false)} posts={posts} reels={reels}
          />
        )}
      </View>

      {/* Floating bar */}
      {!hideBottomBar && (
        <View style={styles.floatingWrap} pointerEvents="box-none">
          <View style={[styles.floatingBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {tabs.slice(0, 2).map((t) => {
              const active = tab === t.key;
              return (
                <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={styles.navBtn}>
                  <Ionicons name={active ? t.icon : t.iconOutline} size={24} color={active ? theme.primary : theme.textSec} />
                  <Text style={{ color: active ? theme.primary : theme.textSec, fontWeight: '600', fontSize: 10, marginTop: 4 }}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity onPress={() => setCreateModal(true)} style={styles.plusWrap}>
              <View style={[styles.plusBtn, { backgroundColor: theme.primary }]}>
                <Ionicons name="add" size={30} color={theme.bg} />
              </View>
            </TouchableOpacity>

            {tabs.slice(2).map((t) => {
              const active = tab === t.key;
              return (
                <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={styles.navBtn}>
                  <Ionicons name={active ? t.icon : t.iconOutline} size={24} color={active ? theme.primary : theme.textSec} />
                  <Text style={{ color: active ? theme.primary : theme.textSec, fontWeight: '600', fontSize: 10, marginTop: 4 }}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* Модалка «Новая публикация» */}
      <Modal visible={createModal} transparent animationType="slide" onRequestClose={closeCreate}>
        <View style={styles.modalBg}>
          <ScrollView
            style={[styles.createSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}
            contentContainerStyle={{ padding: 20 }}
          >
            <View style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: theme.muted, alignSelf: 'center', marginBottom: 14 }} />

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={[styles.modalTitle, { color: theme.text, marginBottom: 0 }]}>Новая публикация</Text>
              <TouchableOpacity onPress={closeCreate}>
                <Ionicons name="close" size={24} color={theme.textSec} />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
              {[
                { k: 'Фото', icon: 'image-outline' },
                { k: 'Видео', icon: 'videocam-outline' },
                { k: 'Рилс', icon: 'film-outline' },
              ].map((t) => (
                <TouchableOpacity
                  key={t.k}
                  onPress={() => { setPostType(t.k); setMediaUri(null); setMediaType(null); }}
                  style={[styles.typePill, { backgroundColor: postType === t.k ? theme.primary : theme.card }]}
                >
                  <Ionicons name={t.icon} size={16} color={postType === t.k ? theme.bg : theme.text} />
                  <Text style={{ color: postType === t.k ? theme.bg : theme.text, fontWeight: '600', fontSize: 13 }}>{t.k}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={pickMedia}
              style={[
                styles.mediaPicker,
                {
                  backgroundColor: theme.card,
                  borderColor: mediaUri ? theme.primary : theme.border,
                },
              ]}
            >
              {mediaUri ? (
                <View style={{ width: '100%', alignItems: 'center' }}>
                  <Image source={{ uri: mediaUri }} style={{ width: '100%', height: 180, borderRadius: 12 }} resizeMode="cover" />
                  {(mediaType === 'video' || postType === 'Видео' || postType === 'Рилс') ? (
                    <View style={{ position: 'absolute', top: 70, width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' }}>
                      <Ionicons name="play" size={24} color="#FFF" />
                    </View>
                  ) : null}
                  <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13, marginTop: 8 }}>Изменить</Text>
                </View>
              ) : (
                <View style={{ alignItems: 'center', paddingVertical: 20 }}>
                  <Ionicons name={postType === 'Фото' ? 'image-outline' : postType === 'Рилс' ? 'film-outline' : 'videocam-outline'} size={36} color={theme.textSec} />
                  <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14, marginTop: 8 }}>
                    Выбрать {postType === 'Фото' ? 'фото' : 'видео'} из галереи
                  </Text>
                  <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 4 }}>
                    {postType === 'Рилс' ? 'Вертикальное видео до 60 сек' : 'Нажмите, чтобы открыть галерею'}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TextInput
              value={postText}
              onChangeText={setPostText}
              placeholder={`Опишите ваш ${postType.toLowerCase()}...`}
              placeholderTextColor={theme.textSec}
              multiline
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border, minHeight: 90, textAlignVertical: 'top', marginTop: 14 }]}
            />

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <TouchableOpacity
                style={[styles.outlineBtn, { flex: 1, borderColor: theme.border, backgroundColor: theme.card }]}
                onPress={closeCreate}
              >
                <Text style={{ color: theme.text, fontWeight: '600' }}>Закрыть</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, { flex: 1, backgroundColor: theme.primary }]}
                onPress={publish}
              >
                <Text style={[styles.btnText, { color: theme.bg }]}>Опубликовать</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  authBox: { width: '100%', maxWidth: 400, padding: 22, borderRadius: 24, borderWidth: 1 },
  logo: { fontSize: 34, fontWeight: '900', textAlign: 'center', letterSpacing: 1 },
  sub: { fontSize: 13, textAlign: 'center', marginBottom: 18, marginTop: 4 },
  input: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12, fontSize: 15 },
  btn: { paddingVertical: 15, borderRadius: 14, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
  outlineBtn: { paddingVertical: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1 },
  typePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16,
  },
  modalTitle: { fontSize: 19, fontWeight: '800', textAlign: 'center', marginBottom: 14 },
  createSheet: {
    width: '100%', maxWidth: 500, maxHeight: '90%',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderWidth: 1,
  },
  mediaPicker: {
    borderWidth: 2, borderStyle: 'dashed', borderRadius: 14,
    padding: 12, justifyContent: 'center', alignItems: 'center',
  },
  floatingWrap: { position: 'absolute', bottom: 18, left: 0, right: 0, alignItems: 'center', paddingHorizontal: 16 },
  floatingBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    width: '100%', maxWidth: 420, height: 68, borderRadius: 34, borderWidth: 1, paddingHorizontal: 14,
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  navBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  plusWrap: {
    width: 54, height: 54, borderRadius: 27,
    marginTop: -20,
    shadowColor: '#3B82F6', shadowOpacity: 0.5, shadowRadius: 10, elevation: 10,
  },
  plusBtn: {
    width: 54, height: 54, borderRadius: 27,
    justifyContent: 'center', alignItems: 'center',
  },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
});
