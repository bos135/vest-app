export const THEMES = {
  dark: {
    bg: '#09090B',
    surface: '#141417',
    card: '#1C1C21',
    text: '#FAFAFA',
    textSec: '#A1A1AA',
    primary: '#3B82F6',
    accent: '#8B5CF6',
    border: '#27272A',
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
  },
};

export const INITIAL_POSTS = [
  {
    id: '1',
    author: 'vest_founder',
    type: 'Фото',
    caption: 'Запускаем Vest! Новая соцсеть + мессенджер + NFT в одном приложении #vest #запуск',
    likes: 142,
    liked: false,
    color: '#2563EB',
  },
  {
    id: '2',
    author: 'crypto_art',
    type: 'Видео',
    caption: 'Бэкстейдж создания новой коллекции цифровых карточек для подписчиков #nft #крипто',
    likes: 89,
    liked: true,
    color: '#7C3AED',
  },
  {
    id: '3',
    author: 'anna_ton',
    type: 'Фото',
    caption: 'Мой новый лук на сегодня 💖 #мода #стиль #vest',
    likes: 56,
    liked: false,
    color: '#DB2777',
  },
];

export const INITIAL_REELS = [
  { id: 'r1', author: '@vest_official', title: 'Обзор функций Vest на планшете #vest #обзор', views: '12.4K', likes: 940, liked: false, bg: '#1E3A8A' },
  { id: 'r2', author: '@creator_ru', title: 'Как монетизировать контент через NFT #nft #монетизация', views: '8.1K', likes: 615, liked: false, bg: '#4C1D95' },
  { id: 'r3', author: '@maria_style', title: 'Тренды весны 2026 #мода #стиль', views: '5.2K', likes: 320, liked: false, bg: '#DB2777' },
];

export const INITIAL_CHATS = [
  { id: 'c1', name: 'Избранное', folder: 'personal', lastMsg: 'Заметки и сохраненные посты', time: '12:00', isNft: false },
  { id: 'c2', name: 'VIP Клуб Vest', folder: 'nft', lastMsg: 'Доступ открыт владельцам NFT', time: '11:45', isNft: true },
  { id: 'c3', name: 'Алексей (Дизайн)', folder: 'personal', lastMsg: 'Макеты новой темы готовы!', time: 'Вчера', isNft: false },
];

export const INITIAL_NFTS = [
  { id: 'n1', title: 'Vest Genesis Pass #01', price: '15 TON (4 500 руб)', desc: 'Доступ ко всем закрытым чатам и VIP-контенту' },
  { id: 'n2', title: 'Founder Badge Gold', price: '5 TON (1 500 руб)', desc: 'Золотая галочка и приоритет в ленте Рилсов' },
];
export const TRENDING_HASHTAGS = [
  { tag: '#vest', count: 12 },
  { tag: '#nft', count: 8 },
  { tag: '#мода', count: 6 },
  { tag: '#стиль', count: 5 },
  { tag: '#крипто', count: 4 },
];
