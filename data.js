export const INITIAL_POSTS = [
  {
    id: 'p1',
    author: 'Vest_Official ✦',
    handle: '@vest_team',
    text: 'Добро пожаловать в Vest 2.0 для iOS и Android! Работает везде без VPN. Теперь с NFT-витриной, рилсами и быстрыми чатами 🚀',
    image: 'https://unsplash.com',
    likes: 128,
    liked: false,
    isNft: true,
  },
  {
    id: 'p2',
    author: 'Elena_Art',
    handle: '@elena_crypto',
    text: 'Заминтила свою первую коллекцию прямо через профиль Vest. Как вам вайб? ✨',
    image: 'https://unsplash.com',
    likes: 84,
    liked: true,
    isNft: false,
  },
];

export const REELS_DATA = [
  {
    id: 'r1',
    author: '@cyber_creator',
    desc: 'Обзор закрытых NFT-чатов в Vest 💎 #web3 #vest',
    likes: '12.4K',
    comments: '340',
    bg: '#1E1B4B',
    preview: 'https://unsplash.com',
  },
  {
    id: 'r2',
    author: '@design_daily',
    desc: 'Делаем неоновый редизайн профиля за 60 секунд 🔥',
    likes: '8.9K',
    comments: '192',
    bg: '#0F172A',
    preview: 'https://unsplash.com',
  },
];

export const INITIAL_CHATS = [
  {
    id: 'c1',
    name: 'Vest_Official ✦',
    lastMessage: 'Добро пожаловать в обновленный чат!',
    time: '11:23',
    unread: 1,
    isNftGated: false,
    status: 'в сети',
    category: 'all',
  },
  {
    id: 'c2',
    name: 'Alpha NFT Club 💎',
    lastMessage: 'Дроп новой коллекции через 2 часа',
    time: '10:45',
    unread: 4,
    isNftGated: true,
    status: '342 участника',
    category: 'nft',
  },
  {
    id: 'c3',
    name: 'Алекс (Дизайн)',
    lastMessage: 'Зацени новый рилс в ленте 🔥',
    time: 'Вчера',
    unread: 0,
    isNftGated: false,
    status: 'смотрит рилсы',
    category: 'personal',
  },
];

export const INITIAL_MESSAGES = {
  c1: [
    {
      id: 'm1',
      text: 'Привет! Нажми дважды на любое сообщение, чтобы поставить реакцию ❤️',
      sender: 'other',
      time: '11:20',
      type: 'text',
    },
    {
      id: 'm2',
      text: 'Genesis Pass #001',
      sender: 'other',
      time: '11:23',
      type: 'nft_gift',
      nftTitle: 'Vest Early Supporter NFT',
    },
  ],
  c2: [
    {
      id: 'm3',
      text: 'Закрытый чат только для держателей токенов Vest.',
      sender: 'other',
      time: '10:45',
      type: 'text',
    },
  ],
  c3: [
    {
      id: 'm4',
      text: 'Зацени новый рилс в ленте 🔥',
      sender: 'other',
      time: 'Вчера',
      type: 'text',
    },
  ],
};

export const USER_NFTS = [
  { id: 'n1', title: 'Vest Genesis #01', price: '150 VEST', color: '#7C3AED', icon: '💎' },
  { id: 'n2', title: 'Cyber Cat #88', price: '85 VEST', color: '#2563EB', icon: '🐱' },
  { id: 'n3', title: 'Early Badge', price: 'Soulbound', color: '#DB2777', icon: '⚡' },
];
