import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Switch,
  useWindowDimensions,
  SafeAreaView,
  Modal,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { THEMES, INITIAL_POSTS, INITIAL_REELS, INITIAL_CHATS, INITIAL_NFTS } from './data';

export default function App() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const [isDark, setIsDark] = useState(true);
  const theme = isDark ? THEMES.dark : THEMES.light;

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phone, setPhone] = useState('+7 ');
  const [smsCode, setSmsCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);

  const [activeTab, setActiveTab] = useState('feed');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [userName, setUserName] = useState('Создатель Vest');
  const [userHandle, setUserHandle] = useState('@vest_creator');
  const [userBio, setUserBio] = useState('Рилсы, Фото, Видео, NFT и платные подписки');
  const [isVipSubscribed, setIsVipSubscribed] = useState(false);
  const [editProfileModal, setEditProfileModal] = useState(false);

  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [reels, setReels] = useState(INITIAL_REELS);
  const [nfts, setNfts] = useState(INITIAL_NFTS);
  const [newPostText, setNewPostText] = useState('');
  const [newPostType, setNewPostType] = useState('Фото');

  const [nftModalOpen, setNftModalOpen] = useState(false);
  const [nftTitle, setNftTitle] = useState('');
  const [nftPrice, setNftPrice] = useState('');

  const [selectedFolder, setSelectedFolder] = useState('all');
  const [activeChatId, setActiveChatId] = useState('c1');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState({
    c1: [{ id: 'm1', text: 'Добро пожаловать в Vest!', fromMe: true }],
    c2: [{ id: 'm2', text: 'Здесь общаются держатели NFT Vest', fromMe: false }],
    c3: [{ id: 'm3', text: 'Привет! Как продвигается разработка?', fromMe: false }],
  });

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={[styles.authContainer, { backgroundColor: theme.bg }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <View style={[styles.authCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.authLogo, { color: theme.primary }]}>VEST</Text>
          <Text style={[styles.authTitle, { color: theme.text }]}>Вход по номеру телефона</Text>
          <Text style={[styles.authSub, { color: theme.textSec }]}>
            Работает в РФ без блокировок. Единый аккаунт для соцсети, чатов и NFT.
          </Text>

          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="+7 (999) 000-00-00"
            placeholderTextColor={theme.textSec}
            style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          />

          {codeSent ? (
            <TextInput
              value={smsCode}
              onChangeText={setSmsCode}
              keyboardType="number-pad"
              placeholder="Код из SMS (введите 1234)"
              placeholderTextColor={theme.textSec}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />
          ) : null}

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            onPress={() => {
              if (!codeSent) {
                if (phone.length < 6) {
                  Alert.alert('Ошибка', 'Введите корректный номер телефона');
                  return;
                }
                setCodeSent(true);
                Alert.alert('SMS отправлено', 'Тестовый код для входа: 1234');
              } else {
                setIsLoggedIn(true);
              }
            }}
          >
            <Text style={styles.primaryBtnText}>{codeSent ? 'Войти в Vest' : 'Получить код по SMS'}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handlePublishPost = () => {
    if (!newPostText.trim()) return;
    if (newPostType === 'Рилс') {
      setReels([
        { id: Date.now().toString(), author: userHandle, title: newPostText, views: '1', likes: 1, bg: '#0F766E' },
        ...reels,
      ]);
      setActiveTab('reels');
    } else {
      setPosts([
        {
          id: Date.now().toString(),
          author: userHandle.replace('@', ''),
          type: newPostType,
          caption: newPostText,
          likes: 1,
          liked: true,
          color: '#2563EB',
        },
        ...posts,
      ]);
    }
    setNewPostText('');
    Alert.alert('Опубликовано', 'Контент добавлен в Vest.');
  };

  const handleCreateNft = () => {
    if (!nftTitle.trim() || !nftPrice.trim()) return;
    setNfts([
      { id: Date.now().toString(), title: nftTitle, price: nftPrice, desc: 'Авторский NFT от ' + userHandle },
      ...nfts,
    ]);
    setNftTitle('');
    setNftPrice('');
    setNftModalOpen(false);
    Alert.alert('NFT выставлен', 'Карточка добавлена на продажу.');
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    const current = messages[activeChatId] || [];
    setMessages({
      ...messages,
      [activeChatId]: [...current, { id: Date.now().toString(), text: chatInput, fromMe: true }],
    });
    setChatInput('');
  };

  const filteredChats = INITIAL_CHATS.filter((c) => selectedFolder === 'all' || c.folder === selectedFolder);
  const currentChat = INITIAL_CHATS.find((c) => c.id === activeChatId) || INITIAL_CHATS[0];

  const renderSettings = () => (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => setSettingsOpen(false)}>
          <Text style={[styles.linkText, { color: theme.primary }]}>Назад</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Настройки</Text>
        <View style={{ width: 50 }} />
      </View>

      <View style={[styles.cardBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Темная / Светлая тема</Text>
            <Text style={[styles.cardSub, { color: theme.textSec }]}>
              {isDark ? 'Включена черная тема' : 'Включена белая тема'}
            </Text>
          </View>
          <Switch value={isDark} onValueChange={setIsDark} trackColor={{ true: theme.primary }} />
        </View>
      </View>

      <View style={[styles.cardBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Аккаунт</Text>
        <Text style={[styles.cardSub, { color: theme.textSec, marginTop: 6 }]}>Номер: {phone}</Text>
        <Text style={[styles.cardSub, { color: theme.textSec, marginTop: 4 }]}>Статус: Работает в РФ</Text>
        <TouchableOpacity
          style={[styles.outlineBtn, { borderColor: '#EF4444', marginTop: 16 }]}
          onPress={() => {
            setSettingsOpen(false);
            setIsLoggedIn(false);
          }}
        >
          <Text style={{ color: '#EF4444', fontWeight: '600' }}>Выйти из аккаунта</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderProfile = () => {
    if (settingsOpen) return renderSettings();
    return (
      <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>{userHandle}</Text>
          <TouchableOpacity
            style={[styles.settingsBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => setSettingsOpen(true)}
          >
            <Text style={[styles.settingsBtnText, { color: theme.text }]}>Настройки</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.profileHero, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={[styles.avatarBig, { backgroundColor: theme.primary }]}>
            <Text style={styles.avatarBigText}>{userName[0] || 'V'}</Text>
          </View>
          <Text style={[styles.profileName, { color: theme.text }]}>
            {userName} {isVipSubscribed ? '[VIP]' : ''}
          </Text>
          <Text style={[styles.profileBio, { color: theme.textSec }]}>{userBio}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: theme.text }]}>{posts.length + reels.length}</Text>
              <Text style={[styles.statLbl, { color: theme.textSec }]}>Постов</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: theme.text }]}>1 280</Text>
              <Text style={[styles.statLbl, { color: theme.textSec }]}>Подписчиков</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: theme.text }]}>{nfts.length}</Text>
              <Text style={[styles.statLbl, { color: theme.textSec }]}>NFT</Text>
            </View>
          </View>

          <View style={styles.profileActions}>
            <TouchableOpacity
              style={[styles.outlineBtn, { borderColor: theme.border, flex: 1 }]}
              onPress={() => setEditProfileModal(true)}
            >
              <Text style={{ color: theme.text, fontWeight: '600' }}>Изменить</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.primaryBtnSmall, { backgroundColor: theme.accent }]}
            
