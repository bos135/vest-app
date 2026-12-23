import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, TextInput,
  useWindowDimensions, SafeAreaView, Modal, Alert, Image, ScrollView
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import { THEMES, INITIAL_POSTS, INITIAL_REELS, INITIAL_CHATS, INITIAL_SUBSCRIBED } from './data';
import ProfileScreen from './ProfileScreen';
import { ChatsScreen } from './MarketAndChats';
import FeedScreen from './FeedScreen';

export default function App() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const [isDark, setIsDark] = useState(true);
  const theme = isDark ? THEMES.dark : THEMES.light;

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phone, setPhone] = useState('+7 ');
  const [codeSent, setCodeSent] = useState(false);

  const [tab, setTab] = useState('posts');
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [reels, setReels] = useState(INITIAL_REELS);
  const [hideBottomBar, setHideBottomBar] = useState(false);

  // ---- Подписки ----
  const [subscribedAuthors, setSubscribedAuthors] = useState(INITIAL_SUBSCRIBED);

  const toggleSubscribe = (handle) => {
    const clean = String(handle || '').replace('@', '');
    if (!clean) return;
    setSubscribedAuthors((prev) =>
      prev.includes(clean) ? prev.filter((h) => h !== clean) : [...prev, clean]
    );
  };

  // ---- Сохранённые посты (закладки) ----
  const [savedPostIds, setSavedPostIds] = useState([]);

  const toggleSavePost = (postId) => {
    setSavedPostIds((prev) =>
      prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
  };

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
            <Text style={[styles.btnText, { color: '#FFF' }]}>{codeSent ? 'Войти в Vest' : 'Получить код'}</Text>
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
    { key: 'posts', label: 'Главная', emoji: '🏠' },
    { key: 'reels', label: 'Рилсы', emoji: '🎞' },
    { key: 'chats', label: 'Чаты', emoji: '💬' },
    { key: 'profile', label: 'Профиль', emoji: '👤' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Верхняя панель */}
      <View style={[styles.topBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <Text style={[styles.logoSmall, { color: theme.text }]}>Vest</Text>
        <View style={styles.topActions}>
          <TouchableOpacity onPress={() => setIsDark(!isDark)} style={styles.iconBtn}>
            <Text style={{ fontSize: 20 }}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setCreateModal(true)} style={[styles.createBtn, { backgroundColor: theme.primary }]}>
            <Text style={{ color: '#FFF', fontWeight: '700' }}>＋</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Контент */}
      <View style={{ flex: 1 }}>
        {tab === 'posts' && (
          <FeedScreen
            theme={theme}
            isTablet={isTablet}
            feedMode="posts"
            setFeedMode={() => {}}
            posts={posts}
            reels={reels}
            onTogglePostLike={togglePostLike}
            onTogglePostReaction={togglePostReaction}
            onToggleReelLike={toggleReelLike}
            onToggleReelReaction={toggleReelReaction}
            subscribedAuthors={subscribedAuthors}
            onToggleSubscribe={toggleSubscribe}
            savedPostIds={savedPostIds}
            onToggleSave={toggleSavePost}
            onShareToChat={handleShareToChat}
            chats={chats}
            stories={stories}
            onAddStory={addStory}
          />
        )}

        {tab === 'reels' && (
          <FeedScreen
            theme={theme}
            isTablet={isTablet}
            feedMode="reels"
            setFeedMode={() => setTab('posts')}
            posts={posts}
            reels={reels}
            onTogglePostLike={togglePostLike}
            onTogglePostReaction={togglePostReaction}
            onToggleReelLike={toggleReelLike}
            onToggleReelReaction={toggleReelReaction}
            subscribedAuthors={subscribedAuthors}
            onToggleSubscribe={toggleSubscribe}
            savedPostIds={savedPostIds}
            onToggleSave={toggleSavePost}
            onShareToChat={handleShareToChat}
            chats={chats}
            stories={stories}
            onAddStory={addStory}
          />
        )}

        {tab === 'chats' && (
          <ChatsScreen
            theme={theme}
            chats={chats}
            setChats={setChats}
            msgs={msgs}
            setMsgs={setMsgs}
            onToggleMessageReaction={toggleMessageReaction}
            onHideBottomBar={setHideBottomBar}
          />
        )}

        {tab === 'profile' && (
          <ProfileScreen
            theme={theme}
            isDark={isDark}
            setIsDark={setIsDark}
            phone={phone}
            onLogout={() => setIsLoggedIn(false)}
            posts={posts}
            reels={reels}
            savedPostIds={savedPostIds}
            onToggleSave={toggleSavePost}
            onToggleLike={togglePostLike}
            onToggleReaction={togglePostReaction}
            subscribedAuthors={subscribedAuthors}
            onToggleSubscribe={toggleSubscribe}
            stories={stories}
            onAddStory={addStory}
          />
        )}
      </View>

      {/* Нижняя панель */}
      {!hideBottomBar && (
        <View style={[styles.bottomBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
          {tabs.map((t) => (
            <TouchableOpacity key={t.key} style={styles.tabBtn} onPress={() => setTab(t.key)}>
              <Text style={{ fontSize: 20, opacity: tab === t.key ? 1 : 0.5 }}>{t.emoji}</Text>
              <Text style={[styles.tabLabel, { color: tab === t.key ? theme.primary : theme.textSec }]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Модалка создания */}
      <Modal visible={createModal} animationType="slide" transparent onRequestClose={closeCreate}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Новая публикация</Text>

            <View style={styles.typeRow}>
              {['Фото', 'Видео', 'Рилс'].map((tp) => (
                <TouchableOpacity
                  key={tp}
                  onPress={() => setPostType(tp)}
                  style={[styles.typeChip, {
                    backgroundColor: postType === tp ? theme.primary : theme.card,
                    borderColor: theme.border,
                  }]}
                >
                  <Text style={{ color: postType === tp ? '#FFF' : theme.text, fontWeight: '600' }}>{tp}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              value={postText}
              onChangeText={setPostText}
              placeholder="Что нового?"
              placeholderTextColor={theme.textSec}
              multiline
              style={[styles.textArea, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />

            {mediaUri ? (
              <Image source={{ uri: mediaUri }} style={styles.preview} resizeMode="cover" />
            ) : null}

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={pickMedia} style={[styles.secondaryBtn, { borderColor: theme.border }]}>
                <Text style={{ color: theme.text }}>Выбрать медиа</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={publish} style={[styles.primaryBtn, { backgroundColor: theme.primary }]}>
                <Text style={{ color: '#FFF', fontWeight: '700' }}>Опубликовать</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={closeCreate} style={styles.closeBtn}>
              <Text style={{ color: theme.textSec }}>Отмена</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  authBox: { width: '100%', maxWidth: 400, padding: 24, borderRadius: 20, borderWidth: 1 },
  logo: { fontSize: 34, fontWeight: '800', textAlign: 'center', marginBottom: 6 },
  logoSmall: { fontSize: 22, fontWeight: '800' },
  sub: { fontSize: 14, textAlign: 'center', marginBottom: 20 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12, fontSize: 16 },
  btn: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  btnText: { fontWeight: '700', fontSize: 16 },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1,
  },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: { padding: 6 },
  createBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  bottomBar: { flexDirection: 'row', borderTopWidth: 1, paddingVertical: 8 },
  tabBtn: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabLabel: { fontSize: 11, marginTop: 2, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalBox: { borderRadius: 20, borderWidth: 1, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 14 },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  typeChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  textArea: { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 90, textAlignVertical: 'top', fontSize: 15 },
  preview: { width: '100%', height: 160, borderRadius: 12, marginTop: 12 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  secondaryBtn: { flex: 1, borderWidth: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  primaryBtn: { flex: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  closeBtn: { alignItems: 'center', marginTop: 12, paddingVertical: 8 },
});
