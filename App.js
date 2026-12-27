import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  useWindowDimensions, SafeAreaView, Alert, ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { THEMES, INITIAL_POSTS, INITIAL_REELS, INITIAL_CHATS, INITIAL_SUBSCRIBED } from './data';
import ProfileScreen from './ProfileScreen';
import { ChatsScreen } from './MarketAndChats';
import FeedScreen from './FeedScreen';
import ReportSheet from './ReportSheet';
import CreatePostSheet from './CreatePostSheet';
import AuthScreen from './AuthScreen';
import { containsBadWords, saveReport } from './moderation';
import { saveState, loadState, saveGlobal, loadGlobal, setUser, clearUser } from './storage';
import { LanguageProvider } from './i18n';
import {
  IconHome, IconReels, IconChats, IconProfile, IconPlus,
} from './Icons';

export default function App() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const [hydrated, setHydrated] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const theme = isDark ? THEMES.dark : THEMES.light;
  const [lang, setLang] = useState('ru');

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phone, setPhone] = useState('+7 ');

  const [tab, setTab] = useState('posts');
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [reels, setReels] = useState(INITIAL_REELS);
  const [hideBottomBar, setHideBottomBar] = useState(false);
  const [subscribedAuthors, setSubscribedAuthors] = useState(INITIAL_SUBSCRIBED);

  const toggleSubscribe = (handle) => {
    const clean = String(handle || '').replace('@', '');
    if (!clean) return;
    setSubscribedAuthors((prev) =>
      prev.includes(clean) ? prev.filter((h) => h !== clean) : [...prev, clean]
    );
  };

  const [blockedUsers, setBlockedUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [hiddenPosts, setHiddenPosts] = useState([]);
  const [hiddenReels, setHiddenReels] = useState([]);
  const [reportTarget, setReportTarget] = useState(null);
  const [savedPosts, setSavedPosts] = useState([]);

  const [userName, setUserName] = useState('Создатель Vest');
  const [userHandle, setUserHandle] = useState('@vest_creator');
  const [userBio, setUserBio] = useState('Основатель Vest • Рилсы, фото и новые идеи');
  const [userAvatar, setUserAvatar] = useState(null);
  const [isPrivateAccount, setIsPrivateAccount] = useState(false);
  const [hideFollowingList, setHideFollowingList] = useState(false);

  const toggleSavePost = (id) => {
    setSavedPosts((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleBlockUser = (handle) => {
    const clean = String(handle || '').replace('@', '');
    if (!clean) return;
    setBlockedUsers((prev) =>
      prev.includes(clean) ? prev.filter((h) => h !== clean) : [...prev, clean]
    );
  };

  const openReport = (type, item) => {
    setReportTarget({ type, item });
  };

  const handleReport = (type, item, reason) => {
    const report = {
      type,
      itemId: item.id || null,
      author: item.author || null,
      reason: reason || 'Другое',
      title: item.caption || item.title || item.text || '',
    };
    saveReport(report).then(() => {
      setReports((prev) => [...prev, report]);
      Alert.alert('Жалоба отправлена', 'Мы рассмотрим её в течение 24 часов.');
    });
  };

  const hidePost = (id) => {
    setHiddenPosts((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const hideReel = (id) => {
    setHiddenReels((prev) => (prev.includes(id) ? prev : [...prev, id]));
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

  const defaultChats = () =>
    INITIAL_CHATS.map((c, idx) => ({
      ...c,
      username: idx === 0 ? '@vest_creator' : idx === 1 ? '@vip_club' : '@alex_design',
      pinned: false,
      muted: false,
      archived: false,
      unread: false,
    }));

  const defaultMsgs = () => ({
    c1: [{ id: '1', text: 'Добро пожаловать в Vest!', time: '12:00', me: true }],
    c2: [{ id: '2', text: 'Закрытый чат держателей Vest', time: '11:45', me: false }],
    c3: [{ id: '3', text: 'Привет! Как дела с приложением?', time: 'Вчера', me: false }],
  });

  // ---- Загрузка пользовательских данных (per-user) ----
  const loadUserData = async () => {
    const [
      l_posts, l_reels, l_chats, l_msgs, l_stories,
      l_saved, l_blocked, l_reports, l_hiddenPosts, l_hiddenReels,
      l_userName, l_userHandle, l_userBio, l_private, l_hideFollowing,
      l_subscribed, l_userAvatar,
    ] = await Promise.all([
      loadState('posts', INITIAL_POSTS),
      loadState('reels', INITIAL_REELS),
      loadState('chats', defaultChats()),
      loadState('msgs', defaultMsgs()),
      loadState('stories', []),
      loadState('savedPosts', []),
      loadState('blockedUsers', []),
      loadState('reports', []),
      loadState('hiddenPosts', []),
      loadState('hiddenReels', []),
      loadState('userName', 'Создатель Vest'),
      loadState('userHandle', '@vest_creator'),
      loadState('userBio', 'Основатель Vest • Рилсы, фото и новые идеи'),
      loadState('isPrivateAccount', false),
      loadState('hideFollowingList', false),
      loadState('subscribedAuthors', INITIAL_SUBSCRIBED),
      loadState('userAvatar', null),
    ]);

    setPosts(l_posts);
    setReels(l_reels);
    setChats(l_chats);
    setMsgs(l_msgs);
    setStories(l_stories);
    setSavedPosts(l_saved);
    setBlockedUsers(l_blocked);
    setReports(l_reports);
    setHiddenPosts(l_hiddenPosts);
    setHiddenReels(l_hiddenReels);
    setUserName(l_userName);
    setUserHandle(l_userHandle);
    setUserBio(l_userBio);
    setUserAvatar(l_userAvatar);
    setIsPrivateAccount(l_private);
    setHideFollowingList(l_hideFollowing);
    setSubscribedAuthors(l_subscribed);
  };

  // ---- Стартовая загрузка ----
  useEffect(() => {
    (async () => {
      const [l_isDark, l_lang, l_isLoggedIn, l_phone] = await Promise.all([
        loadGlobal('isDark', true),
        loadGlobal('lang', 'ru'),
        loadGlobal('isLoggedIn', false),
        loadGlobal('phone', '+7 '),
      ]);

      setIsDark(l_isDark);
      setLang(l_lang);
      setIsLoggedIn(l_isLoggedIn);
      setPhone(l_phone);

      if (l_isLoggedIn && l_phone) {
        setUser(l_phone);
        await loadUserData();
      }

      setHydrated(true);
    })();
  }, []);

  // ---- Глобальные сохранения ----
  useEffect(() => { if (hydrated) saveGlobal('isDark', isDark); }, [isDark, hydrated]);
  useEffect(() => { if (hydrated) saveGlobal('lang', lang); }, [lang, hydrated]);
  useEffect(() => { if (hydrated) saveGlobal('isLoggedIn', isLoggedIn); }, [isLoggedIn, hydrated]);
  useEffect(() => { if (hydrated) saveGlobal('phone', phone); }, [phone, hydrated]);

  // ---- Пользовательские сохранения (только когда залогинен) ----
  useEffect(() => { if (hydrated && isLoggedIn) saveState('posts', posts); }, [posts, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('reels', reels); }, [reels, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('chats', chats); }, [chats, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('msgs', msgs); }, [msgs, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('stories', stories); }, [stories, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('savedPosts', savedPosts); }, [savedPosts, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('blockedUsers', blockedUsers); }, [blockedUsers, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('reports', reports); }, [reports, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('hiddenPosts', hiddenPosts); }, [hiddenPosts, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('hiddenReels', hiddenReels); }, [hiddenReels, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('userName', userName); }, [userName, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('userHandle', userHandle); }, [userHandle, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('userBio', userBio); }, [userBio, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('userAvatar', userAvatar); }, [userAvatar, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('isPrivateAccount', isPrivateAccount); }, [isPrivateAccount, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('hideFollowingList', hideFollowingList); }, [hideFollowingList, hydrated, isLoggedIn]);
  useEffect(() => { if (hydrated && isLoggedIn) saveState('subscribedAuthors', subscribedAuthors); }, [subscribedAuthors, hydrated, isLoggedIn]);

  const handleAuth = async ({ mode, name, phone: authPhone, handle }) => {
    setUser(authPhone);
    await loadUserData();
    setPhone(authPhone);
    if (mode === 'register') {
      setUserName(name);
      setUserHandle(handle);
    }
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    clearUser();
    setIsLoggedIn(false);
  };

  const handleDeleteAccount = async () => {
    try {
      setPosts(INITIAL_POSTS);
      setReels(INITIAL_REELS);
      setChats(defaultChats());
      setMsgs(defaultMsgs());
      setStories([]);
      setSavedPosts([]);
      setBlockedUsers([]);
      setReports([]);
      setHiddenPosts([]);
      setHiddenReels([]);
      setUserName('Создатель Vest');
      setUserHandle('@vest_creator');
      setUserBio('Основатель Vest • Рилсы, фото и новые идеи');
      setUserAvatar(null);
      setIsPrivateAccount(false);
      setHideFollowingList(false);
      setSubscribedAuthors(INITIAL_SUBSCRIBED);

      await Promise.all([
        saveState('posts', INITIAL_POSTS),
        saveState('reels', INITIAL_REELS),
        saveState('chats', defaultChats()),
        saveState('msgs', defaultMsgs()),
        saveState('stories', []),
        saveState('savedPosts', []),
        saveState('blockedUsers', []),
        saveState('reports', []),
        saveState('hiddenPosts', []),
        saveState('hiddenReels', []),
        saveState('userName', 'Создатель Vest'),
        saveState('userHandle', '@vest_creator'),
        saveState('userBio', 'Основатель Vest • Рилсы, фото и новые идеи'),
        saveState('userAvatar', null),
        saveState('isPrivateAccount', false),
        saveState('hideFollowingList', false),
        saveState('subscribedAuthors', INITIAL_SUBSCRIBED),
      ]);

      clearUser();
      setIsLoggedIn(false);
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось удалить аккаунт. Попробуйте ещё раз.');
    }
  };

  if (!hydrated) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: theme.bg }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Text style={[styles.logo, { color: theme.text }]}>Vest</Text>
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 18 }} />
      </SafeAreaView>
    );
  }

  if (!isLoggedIn) {
    return (
      <LanguageProvider initialLang={lang} onChange={setLang}>
        <AuthScreen onAuth={handleAuth} theme={theme} isDark={isDark} />
      </LanguageProvider>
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
    const target = chats.find((c) => c.id === chatId);
    const targetHandle = String(target?.username || target?.name || '').replace('@', '');
    if (blockedUsers.includes(targetHandle)) {
      Alert.alert('Заблокировано', 'Вы заблокировали этого пользователя.');
      return;
    }

    setChats((prev) => {
      if (prev.find((c) => c.id === chatId)) return prev;
      return [
        {
          id: chatId,
          name: `Чат ${chatId}`,
          folder: 'personal',
          lastMsg: 'Новый чат',
          time: 'сейчас',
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

  const handleForwardMessage = (targetChatId, message) => {
    const target = chats.find((c) => c.id === targetChatId);
    const targetHandle = String(target?.username || target?.name || '').replace('@', '');
    if (blockedUsers.includes(targetHandle)) {
      Alert.alert('Заблокировано', 'Нельзя переслать сообщение заблокированному пользователю.');
      return;
    }

    setChats((prev) => {
      if (prev.find((c) => c.id === targetChatId)) return prev;
      return [
        {
          id: targetChatId,
          name: `Чат ${targetChatId}`,
          folder: 'personal',
          lastMsg: 'Новый чат',
          time: 'сейчас',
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
    const forwarded = {
      id: `f_${Date.now()}`,
      time: timeStr,
      me: true,
      text: message.text || '',
      isVideo: message.isVideo || false,
      videoTitle: message.videoTitle || undefined,
      sharedPost: message.sharedPost || undefined,
      forwarded: true,
    };
    setMsgs((prev) => ({
      ...prev,
      [targetChatId]: [...(prev[targetChatId] || []), forwarded],
    }));
  };

  const handleCreatePost = ({ type, text, mediaUri, mediaType }) => {
    if (containsBadWords(text)) {
      Alert.alert('Недопустимый контент', 'Текст содержит запрещённые слова.');
      return;
    }
    const id = Date.now().toString();
    if (type === 'Рилс') {
      setReels([{
        id,
        author: '@vest_creator',
        title: text || 'Новый рилс',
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
        type,
        caption: text || 'Новая публикация',
        likes: 0,
        liked: false,
        reactions: {},
        color: '#2563EB',
        mediaUri,
        mediaType,
      }, ...posts]);
      setTab('posts');
    }
    setCreateModal(false);
  };

  const visiblePosts = posts.filter(
    (p) => !blockedUsers.includes(String(p.author || '').replace('@', ''))
      && !hiddenPosts.includes(p.id)
  );
  const visibleReels = reels.filter(
    (r) => !blockedUsers.includes(String(r.author || '').replace('@', ''))
      && !hiddenReels.includes(r.id)
  );

  const T = {
    ru: { home: 'Главная', reels: 'Рилсы', chats: 'Чаты', profile: 'Профиль' },
    en: { home: 'Home', reels: 'Reels', chats: 'Chats', profile: 'Profile' },
  }[lang] || { home: 'Главная', reels: 'Рилсы', chats: 'Чаты', profile: 'Профиль' };

  const tabs = [
    { key: 'posts', label: T.home, Icon: IconHome },
    { key: 'reels', label: T.reels, Icon: IconReels },
    { key: 'chats', label: T.chats, Icon: IconChats },
    { key: 'profile', label: T.profile, Icon: IconProfile },
  ];
  return (
    <LanguageProvider initialLang={lang} onChange={setLang}>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <StatusBar style={isDark ? 'light' : 'dark'} />

        <View style={{ flex: 1 }}>
          {(tab === 'posts' || tab === 'reels') && (
            <FeedScreen
              theme={theme}
              feedMode={tab === 'reels' ? 'reels' : 'posts'}
              setFeedMode={(m) => setTab(m === 'reels' ? 'reels' : 'posts')}
              posts={visiblePosts}
              reels={visibleReels}
              onTogglePostLike={togglePostLike}
              onToggleReelLike={toggleReelLike}
              onShareToChat={handleShareToChat}
              stories={stories}
              onAddStory={addStory}
              onTogglePostReaction={togglePostReaction}
              onToggleReelReaction={toggleReelReaction}
              onReelsModeChange={setHideBottomBar}
              subscribedAuthors={subscribedAuthors}
              onToggleSubscribe={toggleSubscribe}
              onOpenReport={openReport}
              onHidePost={hidePost}
              onHideReel={hideReel}
              blockedUsers={blockedUsers}
              onBlockUser={toggleBlockUser}
              savedPosts={savedPosts}
              onToggleSavePost={toggleSavePost}
            />
          )}
          {tab === 'chats' && (
            <ChatsScreen
              theme={theme} isTablet={isTablet} posts={posts}
              chats={chats} setChats={setChats}
              msgs={msgs} setMsgs={setMsgs}
              onToggleMessageReaction={toggleMessageReaction}
              subscribedAuthors={subscribedAuthors}
              onToggleSubscribe={toggleSubscribe}
              onOpenReport={openReport}
              onForwardMessage={handleForwardMessage}
              blockedUsers={blockedUsers}
              onBlockUser={toggleBlockUser}
            />
          )}
          {tab === 'profile' && (
            <ProfileScreen
              theme={theme} isDark={isDark} setIsDark={setIsDark} phone={phone}
              onLogout={handleLogout}
              onDeleteAccount={handleDeleteAccount}
              posts={posts} reels={reels}
              subscribedAuthors={subscribedAuthors}
              onToggleSubscribe={toggleSubscribe}
              blockedUsers={blockedUsers}
              onBlockUser={toggleBlockUser}
              reports={reports}
              savedPosts={savedPosts}
              userName={userName} setUserName={setUserName}
              userHandle={userHandle} setUserHandle={setUserHandle}
              userBio={userBio} setUserBio={setUserBio}
              userAvatar={userAvatar} setUserAvatar={setUserAvatar}
              isPrivateAccount={isPrivateAccount} setIsPrivateAccount={setIsPrivateAccount}
              hideFollowingList={hideFollowingList} setHideFollowingList={setHideFollowingList}
              lang={lang} setLang={setLang}
            />
          )}
        </View>

        {!hideBottomBar && (
          <View style={styles.floatingWrap} pointerEvents="box-none">
            <View style={[styles.floatingBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              {tabs.slice(0, 2).map((t) => {
                const active = tab === t.key;
                const Icon = t.Icon;
                return (
                  <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={styles.navBtn}>
                    <Icon size={22} color={active ? theme.primary : theme.textSec} filled={active} />
                    <Text style={{ color: active ? theme.primary : theme.textSec, fontWeight: '600', fontSize: 10, marginTop: 4 }}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity onPress={() => setCreateModal(true)} style={styles.plusWrap}>
                <View style={[styles.plusBtn, { backgroundColor: theme.primary }]}>
                  <IconPlus size={26} color="#FFF" />
                </View>
              </TouchableOpacity>

              {tabs.slice(2).map((t) => {
                const active = tab === t.key;
                const Icon = t.Icon;
                return (
                  <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={styles.navBtn}>
                    <Icon size={22} color={active ? theme.primary : theme.textSec} filled={active} />
                    <Text style={{ color: active ? theme.primary : theme.textSec, fontWeight: '600', fontSize: 10, marginTop: 4 }}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <CreatePostSheet
          visible={createModal}
          onClose={() => setCreateModal(false)}
          theme={theme}
          onCreate={handleCreatePost}
        />

        <ReportSheet
          visible={reportTarget !== null}
          onClose={() => setReportTarget(null)}
          theme={theme}
          targetType={reportTarget?.type}
          targetTitle={
            reportTarget?.item?.caption ||
            reportTarget?.item?.title ||
            reportTarget?.item?.text ||
            ''
          }
          onSubmit={(reason) => {
            if (reportTarget) {
              handleReport(reportTarget.type, reportTarget.item, reason);
            }
            setReportTarget(null);
          }}
        />
      </SafeAreaView>
    </LanguageProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  logo: { fontSize: 34, fontWeight: '900', textAlign: 'center', letterSpacing: 1 },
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
    shadowColor: '#6C5CE7', shadowOpacity: 0.5, shadowRadius: 10, elevation: 10,
  },
  plusBtn: {
    width: 54, height: 54, borderRadius: 27,
    justifyContent: 'center', alignItems: 'center',
  },
});
