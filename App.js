import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, TextInput, ScrollView,
  useWindowDimensions, SafeAreaView, Modal, Alert
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { THEMES, INITIAL_POSTS, INITIAL_REELS, INITIAL_NFTS } from './data';
import ProfileScreen from './ProfileScreen';
import { ChatsScreen } from './MarketAndChats';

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

  const [createModal, setCreateModal] = useState(false);
  const [postText, setPostText] = useState('');
  const [postType, setPostType] = useState('Фото');

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: theme.bg }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <View style={[styles.authBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.logo, { color: theme.primary }]}>VEST</Text>
          <Text style={[styles.sub, { color: theme.textSec }]}>Вход по номеру телефона (РФ без блокировок)</Text>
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
            <Text style={styles.btnText}>{codeSent ? 'Войти в Vest' : 'Получить код'}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const publish = () => {
    if (!postText.trim()) return;
    if (postType === 'Рилс') {
      setReels([{ id: Date.now().toString(), author: '@vest_creator', title: postText, views: '1', likes: 1, bg: '#0F766E' }, ...reels]);
      setTab('feed');
      setFeedMode('reels');
    } else {
      setPosts([{ id: Date.now().toString(), author: 'vest_creator', type: postType, caption: postText, likes: 1, liked: true, color: '#2563EB' }, ...posts]);
      setTab('feed');
      setFeedMode('posts');
    }
    setPostText('');
    setCreateModal(false);
  };

  const renderFeed = () => (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={styles.topHeader}>
        <Text style={[styles.brand, { color: theme.text }]}>Vest</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            onPress={() => setFeedMode('posts')}
            style={[styles.pill, { backgroundColor: feedMode === 'posts' ? theme.primary : theme.card }]}
          >
            <Text style={{ color: feedMode === 'posts' ? '#FFF' : theme.text, fontWeight: '700', fontSize: 13 }}>Посты</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFeedMode('reels')}
            style={[styles.pill, { backgroundColor: feedMode === 'reels' ? theme.primary : theme.card }]}
          >
            <Text style={{ color: feedMode === 'reels' ? '#FFF' : theme.text, fontWeight: '700', fontSize: 13 }}>Рилсы</Text>
          </TouchableOpacity>
        </View>
      </View>

      {feedMode === 'reels' ? (
        <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 110 }}>
          {reels.map((r) => (
            <View key={r.id} style={[styles.reel, { backgroundColor: r.bg }]}>
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{r.author}</Text>
              <Text style={{ color: '#FFF', marginVertical: 4 }}>{r.title}</Text>
              <Text style={{ color: '#CBD5E1', fontSize: 12 }}>Просмотров: {r.views} • Лайков: {r.likes}</Text>
            </View>
          ))}
        </ScrollView>
      ) : (
        <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 110 }}>
          {posts.map((p) => (
            <View key={p.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={{ color: theme.text, fontWeight: '700' }}>@{p.author} • {p.type}</Text>
              <View style={[styles.media, { backgroundColor: p.color }]}>
                <Text style={{ color: '#FFF', fontWeight: '700' }}>[{p.type}]</Text>
              </View>
              <Text style={{ color: theme.text }}>{p.caption}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={{ flex: 1 }}>
        {tab === 'feed' && renderFeed()}
        {tab === 'chats' && <ChatsScreen theme={theme} isTablet={isTablet} />}
        {tab === 'profile' && (
          <ProfileScreen
            theme={theme} isDark={isDark} setIsDark={setIsDark} phone={phone}
            onLogout={() => setIsLoggedIn(false)} posts={posts} reels={reels} nfts={nfts}
            onAddNft={(item) => setNfts([item, ...nfts])}
          />
        )}
      </View>

      <View style={styles.floatingWrap} pointerEvents="box-none">
        <View style={[styles.floatingBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <TouchableOpacity onPress={() => setTab('feed')} style={styles.navBtn}>
            <Text style={{ color: tab === 'feed' ? theme.primary : theme.textSec, fontWeight: '800', fontSize: 14 }}>Лента</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setTab('chats')} style={styles.navBtn}>
            <Text style={{ color: tab === 'chats' ? theme.primary : theme.textSec, fontWeight: '800', fontSize: 14 }}>Чаты</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setCreateModal(true)} style={[styles.plusBtn, { backgroundColor: theme.primary }]}>
            <Text style={{ color: '#FFF', fontSize: 26, fontWeight: '600', lineHeight: 28 }}>+</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setTab('profile')} style={styles.navBtn}>
            <Text style={{ color: tab === 'profile' ? theme.primary : theme.textSec, fontWeight: '800', fontSize: 14 }}>Профиль</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal visible={createModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.authBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.logo, { color: theme.text, fontSize: 20 }]}>Новая публикация</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12, justifyContent: 'center' }}>
              {['Фото', 'Видео', 'Рилс'].map((t) => (
                <TouchableOpacity key={t} onPress={() => setPostType(t)} style={[styles.pill, { backgroundColor: postType === t ? theme.primary : theme.card }]}>
                  <Text style={{ color: postType === t ? '#FFF' : theme.text, fontWeight: '600' }}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={postText}
              onChangeText={setPostText}
              placeholder={`Опишите ваш ${postType}...`}
              placeholderTextColor={theme.textSec}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.btn, { flex: 1, backgroundColor: theme.card }]} onPress={() => setCreateModal(false)}>
                <Text style={{ color: theme.text }}>Закрыть</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { flex: 1, backgroundColor: theme.primary }]} onPress={publish}>
                <Text style={styles.btnText}>Опубликовать</Text>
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
  screen: { flex: 1, paddingHorizontal: 16 },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  brand: { fontSize: 24, fontWeight: '900' },
  authBox: { width: '100%', maxWidth: 400, padding: 20, borderRadius: 20, borderWidth: 1 },
  logo: { fontSize: 28, fontWeight: '900', textAlign: 'center', marginBottom: 6 },
  sub: { fontSize: 13, textAlign: 'center', marginBottom: 16 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  btn: { padding: 14, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700' },
    card: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  pill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16 },
  media: { height: 150, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginVertical: 10 },
  reel: { height: 220, borderRadius: 16, padding: 18, justifyContent: 'flex-end', marginBottom: 12 },
  floatingWrap: { position: 'absolute', bottom: 18, left: 0, right: 0, alignItems: 'center', paddingHorizontal: 16 },
  floatingBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', maxWidth: 420, height: 62, borderRadius: 31, borderWidth: 1, paddingHorizontal: 22,
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 12, elevation: 8,
  },
  navBtn: { paddingVertical: 8, paddingHorizontal: 6 },
  plusBtn: { width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
});
