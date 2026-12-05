import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  TextInput,
  ScrollView,
  Switch,
  useWindowDimensions,
  SafeAreaView,
  Modal,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const THEMES = {
  dark: {
    bg: '#09090B',
    surface: '#141417',
    card: '#1C1C21',
    text: '#FAFAFA',
    textSec: '#A1A1AA',
    primary: '#3B82F6',
    accent: '#8B5CF6',
    border: '#27272A',
    badgeBg: '#1E293B',
  },
  light: {
    bg: '#F8FAFC',
    surface: '#FFFFFF',
    card: '#F1F5F9',
    text: '#0F172A',
    textSec: '#64748B',
    primary: '#2563EB',
    accent: '#7C3AED',
    border: '#E2E8F0',
    badgeBg: '#E0E7FF',
  },
};

const INITIAL_POSTS = [
  {
    id: '1',
    author: 'vest_founder',
    type: 'Фото',
    caption: 'Запускаем Vest! Новая соцсеть + мессенджер + NFT в одном месте 🚀',
    likes: 142,
    liked: false,
    color: '#2563EB',
  },
  {
    id: '2',
    author: 'crypto_art',
    type: 'Видео',
    caption: 'Бэкстейдж создания новой коллекции цифровых карточек для подписчиков ✨',
    likes: 89,
    liked: true,
    color: '#7C3AED',
  },
];

const INITIAL_REELS = [
  { id: 'r1', author: '@vest_official', title: 'Обзор функций Vest на планшете', views: '12.4K', likes: 940, bg: '#1E3A8A' },
  { id: 'r2', author: '@creator_ru', title: 'Как монетизировать контент через NFT', views: '8.1K', likes: 615, bg: '#4C1D95' },
];

const INITIAL_CHATS = [
  { id: 'c1', name: 'Избранное', folder: 'personal', lastMsg: 'Заметки и сохраненные посты', time: '12:00', isNft: false },
  { id: 'c2', name: 'VIP Клуб Vest 💎', folder: 'nft', lastMsg: 'Доступ открыт владельцам NFT', time: '11:45', isNft: true },
  { id: 'c3', name: 'Алексей (Дизайн)', folder: 'personal', lastMsg: 'Макеты новой темы готовы!', time: 'Вчера', isNft: false },
];

const INITIAL_NFTS = [
  { id: 'n1', title: 'Vest Genesis Pass #01', price: '15 TON (~4 500 ₽)', desc: 'Дает доступ ко всем закрытым чатам и VIP-контенту' },
  { id: 'n2', title: 'Founder Badge Gold', price: '5 TON (~1 500 ₽)', desc: 'Золотая галочка и приоритет в ленте Рилсов' },
];

export default function App() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  // Тема (Черная по умолчанию, переключается на Белую)
  const [isDark, setIsDark] = useState(true);
  const theme = isDark ? THEMES.dark : THEMES.light;

  // Авторизация по номеру телефона
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phone, setPhone] = useState('+7 ');
  const [smsCode, setSmsCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);

  // Навигация
  const [activeTab, setActiveTab] = useState('feed'); // feed | reels | chats | market | profile
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Данные профиля
  const [userName, setUserName] = useState('Создатель Vest');
  const [userHandle, setUserHandle] = useState('@vest_creator');
  const [userBio, setUserBio] = useState('Рилсы • Фото • Видео • Эксклюзивные NFT и подписки');
  const [isVipSubscribed, setIsVipSubscribed] = useState(false);
  const [editProfileModal, setEditProfileModal] = useState(false);

  // Контент
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [reels, setReels] = useState(INITIAL_REELS);
  const [nfts, setNfts] = useState(INITIAL_NFTS);
  const [newPostText, setNewPostText] = useState('');
  const [newPostType, setNewPostType] = useState('Фото');

  // Публикация нового NFT
  const [nftModalOpen, setNftModalOpen] = useState(false);
  const [nftTitle, setNftTitle] = useState('');
  const [nftPrice, setNftPrice] = useState('');

  // Чаты
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [activeChatId, setActiveChatId] = useState('c1');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState({
    c1: [{ id: 'm1', text: 'Добро пожаловать в Vest!', fromMe: true }],
    c2: [{ id: 'm2', text: 'Здесь общаются держатели NFT Vest 💎', fromMe: false }],
    c3: [{ id: 'm3', text: 'Привет! Как продвигается разработка?', fromMe: false }],
  });

  // --- ЭКРАН ВХОДА ПО НОМЕРУ ТЕЛЕФОНА ---
  if (!isLoggedIn) {
    return (
      <SafeAreaView style={[styles.authContainer, { backgroundColor: theme.bg }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <View style={[styles.authCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.authLogo, { color: theme.primary }]}>VEST</Text>
          <Text style={[styles.authTitle, { color: theme.text }]}>Вход по номеру телефона</Text>
          <Text style={[styles.authSub, { color: theme.textSec }]}>
            Работает в РФ без ограничений • Единый аккаунт для соцсети, чатов и NFT
          </Text>

          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="+7 (999) 000-00-00"
            placeholderTextColor={theme.textSec}
            style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          />

          {codeSent && (
            <TextInput
              value={smsCode}
              onChangeText={setSmsCode}
              keyboardType="number-pad"
              placeholder="Код из SMS (введите 1234)"
              placeholderTextColor={theme.textSec}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />
          )}

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            onPress={() => {
              if (!codeSent) {
                if (phone.length < 6) return Alert.alert('Ошибка', 'Введите корректный номер телефона');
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

  // --- ДОБАВЛЕНИЕ ПОСТА / РИЛСА ---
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
    Alert.alert('Опубликовано!', `Ваш контент (${newPostType}) добавлен в Vest.`);
  };

  // --- ДОБАВЛЕНИЕ NFT ---
  const handleCreateNft = () => {
    if (!nftTitle.trim() || !nftPrice.trim()) return;
    setNfts([
      { id: Date.now().toString(), title: nftTitle, price: nftPrice, desc: 'Авторский NFT от ' + userHandle },
      ...nfts,
    ]);
    setNftTitle('');
    setNftPrice('');
    setNftModalOpen(false);
    Alert.alert('NFT выставлен', 'Карточка добавлена на витрину продажи.');
  };

  // --- ОТПРАВКА СООБЩЕНИЯ ---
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

  // --- ЭКРАН НАСТРОЕК (С ПЕРЕКЛЮЧЕНИЕМ ТЕМЫ) ---
  const renderSettings = () => (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => setSettingsOpen(false)}>
          <Text style={[styles.linkText, { color: theme.primary }]}>← Назад в профиль</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Настройки</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={[styles.cardBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Оформление приложения</Text>
            <Text style={[styles.cardSub, { color: theme.textSec }]}>
              Сейчас выбрана: {isDark ? 'Черная тема 🌙' : 'Белая тема ☀️'}
            </Text>
          </View>
          <Switch value={isDark} onValueChange={setIsDark} trackColor={{ true: theme.primary }} />
        </View>
      </View>

      <View style={[styles.cardBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Аккаунт и безопасность</Text>
        <Text style={[styles.cardSub, { color: theme.textSec, marginTop: 6 }]}>Телефон: {phone}</Text>
        <Text style={[styles.cardSub, { color: theme.textSec, marginTop: 4 }]}>Сервер: РФ (Прямое соединение без VPN)</Text>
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

  // --- ЭКРАН ПРОФИЛЯ ---
  const renderProfile = () => {
    if (settingsOpen) return renderSettings();

    return (
                
