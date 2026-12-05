import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, TextInput, ScrollView,
  useWindowDimensions, SafeAreaView, Modal, Alert
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { THEMES, INITIAL_POSTS, INITIAL_REELS, INITIAL_NFTS } from './data';
import ProfileScreen from './ProfileScreen';
import { ChatsScreen, MarketScreen } from './MarketAndChats';

export default function App() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const [isDark, setIsDark] = useState(true);
  const theme = isDark ? THEMES.dark : THEMES.light;

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phone, setPhone] = useState('+7 ');
  const [codeSent, setCodeSent] = useState(false);

  const [tab, setTab] = useState('feed');
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [reels, setReels] = useState(INITIAL_REELS);
  const [nfts, setNfts] = useState(INITIAL_NFTS);

  const [postText, setPostText] = useState('');
  const [postType, setPostType] = useState('Фото');
  const [nftModal, setNftModal] = useState(false);
  const [nftTitle, setNftTitle] = useState('');
  const [nftPrice, setNftPrice] = useState('');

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
      setTab('reels');
    } else {
      setPosts([{ id: Date.now().toString(), author: 'vest_creator', type: postType, caption: postText, likes: 1, liked: true, color: '#2563EB' }, ...posts]);
    }
    setPostText('');
  };

  const addNft = () => {
    if (!nftTitle.trim() || !nftPrice.trim()) return;
    setNfts([{ id: Date.now().toString(), title: nftTitle, price: nftPrice, desc: 'Авторский NFT Vest' }, ...nfts]);
    setNftTitle('');
    setNftPrice('');
    setNftModal(false);
  };

  const renderFeed = () => (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]}>
      <Text style={[styles.logo, { color: theme.text, textAlign: 'left', marginBottom: 12 }]}>Vest</Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
          {['Фото', 'Видео', 'Рилс'].map((t) => (
            <TouchableOpacity key={t} onPress={() => setPostType(t)} style={[styles.pill, { backgroundColor: postType === t ? theme.primary : theme.card }]}>
              <Text style={{ color: postType === t ? '#FFF' : theme.text }}>{t}</Text>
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
        <TouchableOpacity style={[styles.btn, { backgroundColor: theme.primary }]} onPress={publish}>
          <Text style={styles.btnText}>Опубликовать</Text>
        </TouchableOpacity>
      </View>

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
  );

  const renderReels = () => (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]}>
      <Text style={[styles.logo, { color: theme.text, textAlign: 'left', marginBottom: 12 }]}>Рилсы</Text>
      {reels.map((r) => (
        <View key={r.id} style={[styles.reel, { backgroundColor: r.bg }]}>
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{r.author}</Text>
          <Text style={{ color: '#FFF', marginVertical: 4 }}>{r.title}</Text>
          <Text style={{ color: '#CBD5E1', fontSize: 12 }}>Просмотров: {r.views} • Лайков: {r.likes}</Text>
        </View>
      ))}
    </ScrollView>
  );

  const nav = [
    { k: 'feed', l: 'Лента' },
    { k: 'reels', l: 'Рилсы' },
    { k: 'chats', l: 'Чаты' },
    { k: 'market', l: 'NFT/VIP' },
    { k: 'profile', l: 'Профиль' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg, flexDirection: isTablet ? 'row' : 'column' }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {isTablet ? (
        <View style={[styles.sidebar, { backgroundColor: theme.surface, borderRightColor: theme.border }]}>
          <Text style={[styles.logo, { color: theme.primary, marginBottom: 16 }]}>VEST</Text>
          {nav.map((i) => (
            <TouchableOpacity key={i.k} onPress={() => setTab(i.k)} style={[styles.navItem, tab === i.k && { backgroundColor: theme.card }]}>
              <Text style={{ color: tab === i.k ? theme.primary : theme.text, fontWeight: '700' }}>{i.l}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}

      <View style={{ flex: 1 }}>
        {tab === 'feed' && renderFeed()}
        {tab === 'reels' && renderReels()}
        {tab === 'chats' && <ChatsScreen theme={theme} isTablet={isTablet} />}
        {tab === 'market' && <MarketScreen theme={theme} nfts={nfts} onOpenNftModal={() => setNftModal(true)} />}
        {tab === 'profile' && (
          <ProfileScreen
            theme={theme} isDark={isDark} setIsDark={setIsDark} phone={phone}
            onLogout={() => setIsLoggedIn(false)} posts={posts} reels={reels} nfts={nfts}
            onOpenNftModal={() => setNftModal(true)}
          />
        )}
      </View>

      {!isTablet ? (
        <View style={[styles.bottomBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
          {nav.map((i) => (
            <TouchableOpacity key={i.k} onPress={() => setTab(i.k)}>
              <Text style={{ color: tab === i.k ? theme.primary : theme.textSec, fontWeight: '700' }}>{i.l}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}

      <Modal visible={nftModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.authBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.logo, { color: theme.text, fontSize: 20 }]}>Новый NFT</Text>
            <TextInput value={nftTitle} onChangeText={setNftTitle} placeholder="Название" placeholderTextColor={theme.textSec} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <TextInput value={nftPrice} onChangeText={setNftPrice} placeholder="Цена (10 TON)" placeholderTextColor={theme.textSec} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.btn, { flex: 1, backgroundColor: theme.card }]} onPress={() => setNftModal(false)}>
                <Text style={{ color: theme.text }}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { flex: 1, backgroundColor: theme.accent }]} onPress={addNft}>
                <Text style={styles.btnText}>Создать</Text>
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
  screen: { flex: 1, padding: 16 },
  authBox: { width: '100%', maxWidth: 400, padding: 20, borderRadius: 18, borderWidth: 1 },
  logo: { fontSize: 28, fontWeight: '900', textAlign: 'center', marginBottom: 6 },
  sub: { fontSize: 13, textAlign: 'center', marginBottom: 16 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  btn: { padding: 14, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700' },
    card: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14 },
  media: { height: 150, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginVertical: 10 },
  reel: { height: 220, borderRadius: 16, padding: 18, justifyContent: 'flex-end', marginBottom: 12 },
  sidebar: { width: 170, padding: 16, borderRightWidth: 1 },
  navItem: { padding: 12, borderRadius: 10, marginBottom: 6 },
  bottomBar: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 12, borderTopWidth: 1 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
});


