import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, TextInput,
  useWindowDimensions, SafeAreaView, Modal, Alert
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { THEMES, INITIAL_POSTS, INITIAL_REELS, INITIAL_NFTS, INITIAL_CHATS } from './data';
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

  const [tab, setTab] = useState('feed');
  const [feedMode, setFeedMode] = useState('posts');
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [reels, setReels] = useState(INITIAL_REELS);
  const [nfts, setNfts] = useState(INITIAL_NFTS);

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
    c2: [{ id: '2', text: 'Закрытый чат держателей NFT Vest', time: '11:45', me: false }],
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

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: theme.bg }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <View style={[styles.authBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.logo, { color: theme.text }]}>Vest</Text>
          <Text style={{ color: theme.accent, fontSize: 14, textAlign: 'center', marginBottom: 4 }}>✨</Text>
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
            style={{ borderRadius: 14, overflow: 'hidden' }}
            onPress={() => {
              if (!codeSent) {
                setCodeSent(true);
                Alert.alert('SMS код', 'Ваш код: 1234');
              } else {
                setIsLoggedIn(true);
              }
            }}
          >
            <LinearGradient
              colors={theme.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.btn}
            >
              <Text style={styles.btnText}>{codeSent ? 'Войти в Vest' : 'Получить код'}</Text>
            </LinearGradient>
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

  const publish = () => {
    if (!postText.trim()) return;
    if (postType === 'Рилс') {
      setReels([{ id: Date.now().toString(), author: '@vest_creator', title: postText, views: '1', likes: 0, liked: false, reactions: {}, bg: '#0F766E' }, ...reels]);
      setTab('feed');
      setFeedMode('reels');
    } else {
      setPosts([{ id: Date.now().toString(), author: 'vest_creator', type: postType, caption: postText, likes: 0, liked: false, reactions: {}, color: '#2563EB' }, ...posts]);
      setTab('feed');
      setFeedMode('posts');
    }
    setPostText('');
    setCreateModal(false);
  };

  const tabs = [
    { key: 'feed', label: 'Лента', icon: 'home', iconOutline: 'home-outline' },
    { key: 'chats', label: 'Чаты', icon: 'chatbubbles', iconOutline: 'chatbubbles-outline' },
    { key: 'profile', label: 'Профиль', icon: 'person', iconOutline: 'person-outline' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={{ flex: 1 }}>
        {tab === 'feed' && (
          <FeedScreen
            theme={theme} feedMode={feedMode} setFeedMode={setFeedMode}
            posts={posts} reels={reels}
            onTogglePostLike={togglePostLike} onToggleReelLike={toggleReelLike}
            onShareToChat={handleShareToChat}
            stories={stories}
            onAddStory={addStory}
            onTogglePostReaction={togglePostReaction}
            onToggleReelReaction={toggleReelReaction}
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
            onLogout={() => setIsLoggedIn(false)} posts={posts} reels={reels} nfts={nfts}
            onAddNft={(item) => setNfts([item, ...nfts])}
          />
        )}
      </View>

      {/* Floating bar с градиентом */}
      <View style={styles.floatingWrap} pointerEvents="box-none">
        <View style={[styles.floatingBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {tabs.slice(0, 2).map((t) => {
            const active = tab === t.key;
            return (
              <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={styles.navBtn}>
                <Ionicons
                  name={active ? t.icon : t.iconOutline}
                  size={22}
                  color={active ? theme.primary : theme.textSec}
                />
                <Text style={{ color: active ? theme.primary : theme.textSec, fontWeight: '700', fontSize: 11, marginTop: 2 }}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity onPress={() => setCreateModal(true)} style={styles.plusWrap}>
            <LinearGradient
              colors={theme.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.plusBtn}
            >
              <Ionicons name="add" size={28} color="#FFF" />
            </LinearGradient>
          </TouchableOpacity>

          {tabs.slice(2).map((t) => {
            const active = tab === t.key;
            return (
              <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={styles.navBtn}>
                <Ionicons
                  name={active ? t.icon : t.iconOutline}
                  size={22}
                  color={active ? theme.primary : theme.textSec}
                />
                <Text style={{ color: active ? theme.primary : theme.textSec, fontWeight: '700', fontSize: 11, marginTop: 2 }}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Модалка «Новая публикация» */}
      <Modal visible={createModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.authBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Новая публикация</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14, justifyContent: 'center' }}>
              {[
                { k: 'Фото', icon: 'image-outline' },
                { k: 'Видео', icon: 'videocam-outline' },
                { k: 'Рилс', icon: 'film-outline' },
              ].map((t) => (
                <TouchableOpacity
                  key={t.k}
                  onPress={() => setPostType(t.k)}
                  style={[styles.typePill, { backgroundColor: postType === t.k ? theme.primary : theme.card }]}
                >
                  <Ionicons name={t.icon} size={14} color={postType === t.k ? '#FFF' : theme.text} />
                  <Text style={{ color: postType === t.k ? '#FFF' : theme.text, fontWeight: '600', fontSize: 13 }}>{t.k}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={postText}
              onChangeText={setPostText}
              placeholder={`Опишите ваш ${postType.toLowerCase()}...`}
              placeholderTextColor={theme.textSec}
              multiline
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border, minHeight: 90, textAlignVertical: 'top' }]}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                style={[styles.outlineBtn, { flex: 1, borderColor: theme.border, backgroundColor: theme.card }]}
                onPress={() => setCreateModal(false)}
              >
                <Text style={{ color: theme.text, fontWeight: '600' }}>Закрыть</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, borderRadius: 12, overflow: 'hidden' }}
                onPress={publish}
              >
                <LinearGradient
                  colors={theme.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.btn}
                >
                  <Text style={styles.btnText}>Опубликовать</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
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
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
});
