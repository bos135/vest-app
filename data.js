export const THEMES = {
  dark: {
    bg: '#0A0A0C',
    bgGradient: ['#0A0A0C', '#050506'],
    surface: '#141416',
    card: '#1B1B1E',
    text: '#F2EEE6',
    textSec: '#8C8578',
    primary: '#E0A93B',
    accent: '#C25A2B',
    border: '#26262A',
    gradient: ['#E0A93B', '#C25A2B'],
    glow: 'rgba(224,169,59,0.2)',
    danger: '#D9534F',
    success: '#7A9A6B',
    warm: '#A67C52',
    muted: '#3E3E44',
  },
  light: {
    bg: '#F7F3EA',
    bgGradient: ['#F7F3EA', '#EFE9DC'],
    surface: '#FFFFFF',
    card: '#EFE9DC',
    text: '#1A1815',
    textSec: '#6B6558',
    primary: '#B8860B',
    accent: '#9A3412',
    border: '#DDD6C7',
    gradient: ['#B8860B', '#9A3412'],
    glow: 'rgba(184,134,11,0.15)',
    danger: '#B83A36',
    success: '#5A7A4B',
    warm: '#8A6A48',
    muted: '#C8C1B0',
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
  {
    id: 'n1', title: 'Роза', emoji: '🌹', animation: 'pulse', priceVsd: 10, supply: '1 / 100',
    desc: 'Классический подарок Vest', isGift: true, forSale: true, creator: '@vest_creator', owner: '@vest_creator',
  },
  {
    id: 'n2', title: 'Мишка', emoji: '🧸', animation: 'float', priceVsd: 25, supply: '1 / 100',
    desc: 'Милый мишка для друзей', isGift: true, forSale: true, creator: '@vest_creator', owner: '@vest_creator',
  },
  {
    id: 'n3', title: 'Сердце', emoji: '💖', animation: 'glow', priceVsd: 50, supply: '1 / 50',
    desc: 'Подарок с любовью', isGift: true, forSale: true, creator: '@vest_creator', owner: '@vest_creator',
  },
  {
    id: 'n4', title: 'Облачко', emoji: '☁️', animation: 'float', priceVsd: 500, supply: '1 / 10',
    desc: 'Мягкое облачко Vest', isGift: false, forSale: true, creator: '@vest_creator', owner: '@vest_creator',
  },
  {
    id: 'n5', title: 'Ракета', emoji: '🚀', animation: 'float', priceVsd: 300, supply: '1 / 20',
    desc: 'К луне вместе с Vest', isGift: false, forSale: true, creator: '@vest_creator', owner: '@vest_creator',
  },
  {
    id: 'n6', title: 'Алмаз', emoji: '💎', animation: 'glow', priceVsd: 1000, supply: '1 / 5',
    desc: 'Алмаз — лучший друг навсегда', isGift: false, forSale: true, creator: '@vest_creator', owner: '@vest_creator',
  },
];

export const INITIAL_STORIES = [];

export const TRENDING_HASHTAGS = [
  { tag: '#vest', count: 12 },
  { tag: '#nft', count: 8 },
  { tag: '#мода', count: 6 },
  { tag: '#стиль', count: 5 },
  { tag: '#крипто', count: 4 },
];
