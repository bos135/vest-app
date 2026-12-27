import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  StyleSheet, useWindowDimensions, Image, Animated, Easing, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import SettingsModal from './SettingsModal';
import UserProfileModal from './UserProfileModal';
import {
  IconSettings, IconClose, IconChevronRight, IconImage, IconFilm, IconPlay,
  IconBookmark, IconHeart, IconComment, IconCheck, IconMore, IconPlus, IconLock,
  IconEyeOff,
} from './Icons';

const SUGGESTED = [
  { handle: 'rusanova_svetlana', name: 'Русанова Светлана', mutual: 3, color: '#7C3AED' },
  { handle: 'ss_bujim', name: 'ss_bujim', mutual: 0, color: '#DB2777' },
  { handle: 'anna_ton', name: 'Анна TON', mutual: 2, color: '#059669' },
  { handle: 'alex_design', name: 'Алексей Дизайнер', mutual: 1, color: '#D97706' },
];

const MY_FOLLOWERS = [
  { handle: 'anna_ton', name: 'Анна TON', color: '#DB2777' },
  { handle: 'alex_design', name: 'Алексей Дизайнер', color: '#059669' },
  { handle: 'maria_style', name: 'Мария Мода', color: '#D97706' },
];

const ACCENTS = ['#7C3AED', '#DB2777', '#059669', '#D97706', '#2563EB', '#DC2626'];

export default function ProfileScreen({
  theme, isDark, setIsDark, phone, onLogout, onDeleteAccount, posts, reels,
  subscribedAuthors = [], onToggleSubscribe,
  blockedUsers = [], onBlockUser, reports = [],
  savedPosts = [],
  userName, setUserName,
  userHandle, setUserHandle,
  userBio, setUserBio,
  userAvatar, setUserAvatar,
  isPrivateAccount, setIsPrivateAccount,
  hideFollowingList, setHideFollowingList,
  lang = 'ru', setLang,
}) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [myListModal, setMyListModal] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);
  const [tab, setTab] = useState('posts');
  const [hiddenSuggested, setHiddenSuggested] = useState([]);

  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(18)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 380, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  const followingPeople = subscribedAuthors.map((handle, idx) => ({
    handle,
    name: handle.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase()),
    color: ACCENTS[idx % ACCENTS.length],
  }));

  const myPosts = posts.filter((p) => String(p.author || '').replace('@', '') === 'vest_creator');
  const myReels = reels.filter((r) => String(r.author || '').replace('@', '') === 'vest_creator');
  const savedItems = posts.filter((p) => savedPosts.includes(p.id));

  const suggestedVisible = SUGGESTED.filter((s) => !hiddenSuggested.includes(s.handle));

  const pickAvatar = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Нет доступа', 'Разрешите доступ к галерее в настройках устройства.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: true,
        aspect: [1, 1],
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (setUserAvatar) setUserAvatar(asset.uri);
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось выбрать фото: ' + (e.message || ''));
    }
  };

  if (settingsOpen) {
    return (
      <SettingsModal
        theme={theme} isDark={isDark} setIsDark={setIsDark} phone={phone}
        userHandle={userHandle} setUserHandle={setUserHandle}
        isPrivateAccount={isPrivateAccount} setIsPrivateAccount={setIsPrivateAccount}
        hideFollowingList={hideFollowingList} setHideFollowingList={setHideFollowingList}
        onClose={() => setSettingsOpen(false)} onLogout={onLogout}
        onDeleteAccount={onDeleteAccount}
        blockedUsers={blockedUsers}
        onUnblockUser={onBlockUser}
        reports={reports}
        lang={lang}
        setLang={setLang}
      />
    );
  }

  const gridData = tab === 'posts' ? myPosts : tab === 'reels' ? myReels : savedItems;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Верхняя панель */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.topIconBtn} onPress={() => setEditModal(true)} activeOpacity={0.7}>
          <IconPlus size={22} color={theme.text} />
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={styles.topIconBtn} activeOpacity={0.7}>
            <IconMore size={22} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.topIconBtn} onPress={() => setSettingsOpen(true)} activeOpacity={0.7}>
            <IconSettings size={22} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Шапка профиля */}
      <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
        <View style={styles.headerRow}>
          <View style={{ alignItems: 'center', width: 102 }}>
            <TouchableOpacity
              style={[styles.thoughtBubble, { backgroundColor: theme.surface, borderColor: theme.border }]}
              activeOpacity={0.75}
              onPress={() => setEditModal(true)}
            >
              <Text style={{ color: theme.textSec, fontSize: 9, fontWeight: '600', textAlign: 'center', lineHeight: 11 }}>
                Поделитесь{'\n'}мыслями...
              </Text>
            </TouchableOpacity>

            <View style={styles.avatarWrap}>
              <TouchableOpacity onPress={pickAvatar} activeOpacity={0.85}>
                <View style={[styles.avatarRing, { borderColor: theme.primary }]}>
                  {userAvatar ? (
                    <Image source={{ uri: userAvatar }} style={styles.avatarImg} />
                  ) : (
                    <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
                      <Text style={styles.avatarLetter}>{(userName[0] || 'V').toUpperCase()}</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.avatarPlus, { backgroundColor: theme.surface, borderColor: theme.bg }]}
                onPress={pickAvatar}
                activeOpacity={0.8}
              >
                <IconPlus size={12} color={theme.text} />
              </TouchableOpacity>
              <View style={[styles.onlineDot, { backgroundColor: theme.success, borderColor: theme.bg }]} />
            </View>
          </View>

          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text style={[styles.username, { color: theme.text }]} numberOfLines={1}>
                {userHandle.replace('@', '')}
              </Text>
              <IconChevronRight size={15} color={theme.text} style={{ transform: [{ rotate: '90deg' }] }} />
              {subscribedAuthors.length > 0 ? (
                <View style={[styles.verified, { backgroundColor: theme.primary }]}>
                  <IconCheck size={9} color="#FFF" />
                </View>
              ) : null}
            </View>

            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>{userName}</Text>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={[styles.statNum, { color: theme.text }]}>{myPosts.length + myReels.length}</Text>
                <Text style={[styles.statLabel, { color: theme.textSec }]}>публикации</Text>
              </View>
              <TouchableOpacity style={styles.statItem} onPress={() => setMyListModal('followers')} activeOpacity={0.7}>
                <Text style={[styles.statNum, { color: theme.text }]}>1 280</Text>
                <Text style={[styles.statLabel, { color: theme.textSec }]}>подписчики</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.statItem} onPress={() => setMyListModal('following')} activeOpacity={0.7}>
                <Text style={[styles.statNum, { color: theme.text }]}>
                  {hideFollowingList ? '—' : subscribedAuthors.length}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textSec }]}>подписки</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Био / приватность */}
        <View style={{ paddingHorizontal: 16, marginTop: 14, gap: 8 }}>
          {isPrivateAccount ? (
            <View style={[styles.statusPill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <IconLock size={11} color={theme.textSec} />
              <Text style={{ color: theme.textSec, fontSize: 12, fontWeight: '600' }}>Закрытый профиль</Text>
            </View>
          ) : null}

          {userBio ? (
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} activeOpacity={0.7} onPress={() => setEditModal(true)}>
              <IconChevronRight size={12} color={theme.primary} />
              <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700', flex: 1 }} numberOfLines={2}>
                {userBio}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Кнопки */}
        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => setEditModal(true)}
            activeOpacity={0.75}
          >
            <Text style={[styles.btnText, { color: theme.text }]}>Редактировать</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.primary, borderColor: theme.primary }]}
            activeOpacity={0.8}
          >
            <Text style={[styles.btnText, { color: '#FFF' }]}>Поделиться профилем</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btnSmall, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => setSettingsOpen(true)}
            activeOpacity={0.75}
          >
            <IconSettings size={16} color={theme.text} />
          </TouchableOpacity>
        </View>
      </Animated.View>
      {/* ====== ВОЗМОЖНО ЗНАКОМЫЕ ====== */}
      {suggestedVisible.length > 0 ? (
        <View style={{ marginTop: 24 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Возможно знакомые</Text>
            <TouchableOpacity activeOpacity={0.7} onPress={() => setMyListModal('suggested')}>
              <Text style={{ color: theme.primary, fontSize: 13, fontWeight: '700' }}>Все</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
          >
            {suggestedVisible.map((s) => {
              const followed = subscribedAuthors.includes(s.handle);
              return (
                <View
                  key={s.handle}
                  style={[styles.suggestCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                >
                  <View style={styles.suggestTop}>
                    <TouchableOpacity
                      onPress={() => setViewingUser(s.handle)}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.suggestAvatar, { backgroundColor: s.color }]}>
                        <Text style={styles.suggestAvatarLetter}>{s.name[0].toUpperCase()}</Text>
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                      hitSlop={10}
                      onPress={() => setHiddenSuggested((prev) => [...prev, s.handle])}
                    >
                      <IconClose size={14} color={theme.textSec} />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity onPress={() => setViewingUser(s.handle)} activeOpacity={0.8}>
                    <Text style={[styles.suggestName, { color: theme.text }]} numberOfLines={1}>
                      {s.name}
                    </Text>
                    <Text style={[styles.suggestMutual, { color: theme.textSec }]} numberOfLines={1}>
                      {s.mutual > 0 ? `${s.mutual} общих подписчиков` : 'Аккаунт зарегистрирован'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.suggestBtn,
                      {
                        backgroundColor: followed ? theme.card : theme.primary,
                        borderColor: followed ? theme.border : theme.primary,
                      },
                    ]}
                    onPress={() => onToggleSubscribe && onToggleSubscribe(s.handle)}
                    activeOpacity={0.8}
                  >
                    <Text style={{
                      color: followed ? theme.text : '#FFF',
                      fontSize: 12, fontWeight: '800',
                    }}>
                      {followed ? 'Вы подписаны' : 'Подписаться'}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* ====== ВКЛАДКИ-ИКОНКИ ====== */}
      <View style={[styles.tabsRow, { borderColor: theme.border }]}>
        {[
          { key: 'posts', Icon: IconImage, label: 'Посты' },
          { key: 'reels', Icon: IconFilm, label: 'Рилсы' },
          { key: 'saved', Icon: IconBookmark, label: 'Сохранённые' },
        ].map((t) => {
          const active = tab === t.key;
          const Icon = t.Icon;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setTab(t.key)}
              activeOpacity={0.7}
              style={styles.tabBtn}
            >
              <Icon size={20} color={active ? theme.text : theme.textSec} filled={active} />
              {active ? <View style={[styles.tabLine, { backgroundColor: theme.text }]} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ====== СЕТКА / ПУСТОЕ СОСТОЯНИЕ ====== */}
      {gridData.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={[styles.emptyLock, { backgroundColor: theme.card }]}>
              <IconLock size={26} color={theme.textSec} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              {tab === 'posts'
                ? 'Пока нет постов'
                : tab === 'reels'
                ? 'Пока нет рилсов'
                : 'Пока ничего не сохранено'}
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSec }]}>
              {tab === 'posts'
                ? 'Нажмите + внизу, чтобы создать первую публикацию'
                : tab === 'reels'
                ? 'Нажмите + и выберите «Рилс», чтобы загрузить видео'
                : 'Сохраняйте посты значком закладки, чтобы вернуться к ним позже'}
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.grid}>
          {gridData.map((item) => {
            const isReel = tab === 'reels';
            const bg = isReel ? (item.bg || theme.accent) : (item.color || theme.primary);
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.88}
                onPress={() => setViewingItem(item)}
                style={[styles.gridCard, { backgroundColor: bg }]}
              >
                {item.mediaUri ? (
                  <Image source={{ uri: item.mediaUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                ) : null}
                <View style={styles.gridShade} />

                <View style={styles.gridTopRow}>
                  <View style={styles.gridBadge}>
                    {isReel ? <IconFilm size={10} color="#FFF" /> : <IconImage size={10} color="#FFF" />}
                    <Text style={styles.gridBadgeText}>{isReel ? 'РИЛС' : (item.type || 'ПОСТ')}</Text>
                  </View>
                  {isReel ? (
                    <View style={styles.gridPlayBadge}>
                      <IconPlay size={12} color="#FFF" />
                    </View>
                  ) : null}
                </View>

                <Text style={styles.gridTitle} numberOfLines={2}>
                  {isReel ? (item.title || '') : (item.caption || '')}
                </Text>

                <View style={styles.gridFooter}>
                  <IconHeart size={11} color="rgba(255,255,255,0.92)" filled />
                  <Text style={styles.gridFooterText}>{item.likes || 0}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* ====== МОДАЛКА: ПОДПИСЧИКИ / ПОДПИСКИ / ВОЗМОЖНО ЗНАКОМЫЕ ====== */}
      <Modal visible={myListModal !== null} transparent animationType="slide" onRequestClose={() => setMyListModal(null)}>
        <View style={styles.modalBackdrop}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setMyListModal(null)} />
          <View style={[styles.bottomSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.sheetHandleWrap}>
              <View style={[styles.sheetHandle, { backgroundColor: theme.muted }]} />
            </View>

            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: theme.text }]}>
                {myListModal === 'followers'
                  ? 'Подписчики'
                  : myListModal === 'suggested'
                  ? 'Возможно знакомые'
                  : hideFollowingList
                  ? 'Подписки скрыты'
                  : `Подписки (${subscribedAuthors.length})`}
              </Text>
              <TouchableOpacity onPress={() => setMyListModal(null)} hitSlop={12}>
                <IconClose size={22} color={theme.textSec} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ marginTop: 8 }} showsVerticalScrollIndicator={false}>
              {myListModal === 'following' && hideFollowingList ? (
                <View style={styles.emptyWrap}>
                  <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <View style={[styles.emptyLock, { backgroundColor: theme.surface }]}>
                      <IconEyeOff size={26} color={theme.textSec} />
                    </View>
                    <Text style={[styles.emptyTitle, { color: theme.text }]}>Список скрыт</Text>
                    <Text style={[styles.emptySubtitle, { color: theme.textSec }]}>
                      Отключите «Скрыть подписки» в приватности, чтобы снова их видеть
                    </Text>
                  </View>
                </View>
              ) : myListModal === 'suggested' ? (
                suggestedVisible.map((s) => {
                  const followed = subscribedAuthors.includes(s.handle);
                  return (
                    <View
                      key={s.handle}
                      style={[styles.personRow, { borderBottomColor: theme.border }]}
                    >
                      <TouchableOpacity
                        onPress={() => { setMyListModal(null); setViewingUser(s.handle); }}
                        activeOpacity={0.7}
                        style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
                      >
                        <View style={[styles.personAvatar, { backgroundColor: s.color }]}>
                          <Text style={styles.personAvatarLetter}>{s.name[0]}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.personName, { color: theme.text }]}>{s.name}</Text>
                          <Text style={[styles.personHandle, { color: theme.textSec }]}>@{s.handle}</Text>
                        </View>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => onToggleSubscribe && onToggleSubscribe(s.handle)}
                        activeOpacity={0.8}
                        style={{
                          paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10,
                          backgroundColor: followed ? theme.card : theme.primary,
                          borderWidth: 1,
                          borderColor: followed ? theme.border : theme.primary,
                        }}
                      >
                        <Text style={{ color: followed ? theme.text : '#FFF', fontSize: 12, fontWeight: '800' }}>
                          {followed ? 'Вы подписаны' : 'Подписаться'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })
              ) : (
                (myListModal === 'followers' ? MY_FOLLOWERS : followingPeople).map((person) => (
                  <TouchableOpacity
                    key={person.handle}
                    onPress={() => { setMyListModal(null); setViewingUser(person.handle); }}
                    activeOpacity={0.7}
                    style={[styles.personRow, { borderBottomColor: theme.border }]}
                  >
                    <View style={[styles.personAvatar, { backgroundColor: person.color }]}>
                      <Text style={styles.personAvatarLetter}>{person.name[0]}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.personName, { color: theme.text }]}>{person.name}</Text>
                      <Text style={[styles.personHandle, { color: theme.textSec }]}>@{person.handle}</Text>
                    </View>
                    <IconChevronRight size={18} color={theme.textSec} />
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
      {/* ====== МОДАЛКА: РЕДАКТИРОВАНИЕ ПРОФИЛЯ ====== */}
      <Modal visible={editModal} transparent animationType="fade" onRequestClose={() => setEditModal(false)}>
        <View style={styles.centerBackdrop}>
          <View style={[styles.editCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.editHeader}>
              <Text style={[styles.editTitle, { color: theme.text }]}>Редактировать профиль</Text>
              <TouchableOpacity onPress={() => setEditModal(false)} hitSlop={12}>
                <IconClose size={20} color={theme.textSec} />
              </TouchableOpacity>
            </View>

            {/* Кнопка смены аватарки */}
            <View style={{ alignItems: 'center', marginBottom: 18 }}>
              <TouchableOpacity onPress={pickAvatar} activeOpacity={0.85}>
                <View style={[styles.editAvatarRing, { borderColor: theme.primary }]}>
                  {userAvatar ? (
                    <Image source={{ uri: userAvatar }} style={styles.editAvatarImg} />
                  ) : (
                    <View style={[styles.editAvatarFallback, { backgroundColor: theme.primary }]}>
                      <Text style={styles.editAvatarLetter}>{(userName[0] || 'V').toUpperCase()}</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
              <TouchableOpacity onPress={pickAvatar} activeOpacity={0.7} style={{ marginTop: 10 }}>
                <Text style={{ color: theme.primary, fontSize: 13, fontWeight: '700' }}>
                  Сменить фото профиля
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.fieldLabel, { color: theme.textSec }]}>ИМЯ</Text>
            <TextInput
              value={userName}
              onChangeText={setUserName}
              placeholder="Имя"
              placeholderTextColor={theme.textSec}
              style={[styles.fieldInput, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />

            <Text style={[styles.fieldLabel, { color: theme.textSec }]}>ЮЗЕРНЕЙМ</Text>
            <View style={[styles.fieldWithPrefix, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.fieldPrefix, { color: theme.textSec }]}>@</Text>
              <TextInput
                value={userHandle.replace('@', '')}
                onChangeText={(v) => setUserHandle('@' + v.replace(/^@/, '').toLowerCase())}
                placeholder="username"
                placeholderTextColor={theme.textSec}
                autoCapitalize="none"
                style={[styles.fieldPrefixInput, { color: theme.text }]}
              />
            </View>

            <Text style={[styles.fieldLabel, { color: theme.textSec }]}>О СЕБЕ</Text>
            <TextInput
              value={userBio}
              onChangeText={setUserBio}
              placeholder="Расскажите о себе..."
              placeholderTextColor={theme.textSec}
              multiline
              maxLength={150}
              style={[styles.fieldInput, styles.fieldMultiline, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />
            <Text style={[styles.counter, { color: theme.textSec }]}>{userBio.length}/150</Text>

            <TouchableOpacity
              onPress={() => setEditModal(false)}
              activeOpacity={0.85}
              style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            >
              <IconCheck size={16} color="#FFF" />
              <Text style={styles.primaryBtnText}>Сохранить</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ====== МОДАЛКА: ПРОСМОТР СВОЕЙ КАРТОЧКИ ====== */}
      <Modal visible={viewingItem !== null} transparent animationType="slide" onRequestClose={() => setViewingItem(null)}>
        <View style={styles.modalBackdrop}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setViewingItem(null)} />
          <View style={[styles.bottomSheet, { backgroundColor: theme.surface, borderColor: theme.border, maxHeight: '88%' }]}>
            <View style={styles.sheetHandleWrap}>
              <View style={[styles.sheetHandle, { backgroundColor: theme.muted }]} />
            </View>

            {viewingItem ? (
              <>
                <View style={styles.viewHeader}>
                  <View style={[styles.viewAvatar, { backgroundColor: theme.primary }]}>
                    {userAvatar ? (
                      <Image source={{ uri: userAvatar }} style={styles.viewAvatarImg} />
                    ) : (
                      <Text style={styles.viewAvatarLetter}>{(userName[0] || 'V').toUpperCase()}</Text>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.viewName, { color: theme.text }]}>{userName}</Text>
                    <Text style={[styles.viewMeta, { color: theme.textSec }]}>
                      {tab === 'reels' ? 'Рилс' : (viewingItem.type || 'Пост')} • {viewingItem.likes || 0} ❤️
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setViewingItem(null)} hitSlop={12}>
                    <IconClose size={20} color={theme.textSec} />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  <View style={[styles.viewMedia, { backgroundColor: theme.card }]}>
                    {viewingItem.mediaUri ? (
                      <Image source={{ uri: viewingItem.mediaUri }} style={{ width: '100%', height: 300 }} resizeMode="cover" />
                    ) : (
                      <View style={[styles.viewMediaFallback, {
                        backgroundColor: tab === 'reels' ? (viewingItem.bg || theme.accent) : (viewingItem.color || theme.primary),
                      }]}>
                        <Text style={styles.viewMediaFallbackText}>
                          {tab === 'reels' ? 'РИЛС' : (viewingItem.type || 'ПОСТ')}
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text style={[styles.viewCaption, { color: theme.text }]}>
                    {tab === 'reels' ? viewingItem.title : viewingItem.caption}
                  </Text>

                  <View style={[styles.viewMetrics, { borderTopColor: theme.border }]}>
                    <View style={styles.viewMetric}>
                      <IconHeart size={16} color={theme.danger} filled />
                      <Text style={[styles.viewMetricValue, { color: theme.text }]}>{viewingItem.likes || 0}</Text>
                    </View>
                    {tab === 'reels' ? (
                      <View style={styles.viewMetric}>
                        <IconPlay size={16} color={theme.primary} />
                        <Text style={[styles.viewMetricValue, { color: theme.text }]}>{viewingItem.views || '0'}</Text>
                      </View>
                    ) : null}
                    <View style={[styles.viewMetric, { marginLeft: 'auto' }]}>
                      <IconComment size={16} color={theme.textSec} />
                      <Text style={[styles.viewMetricValue, { color: theme.textSec }]}>0</Text>
                    </View>
                  </View>
                </ScrollView>
              </>
            ) : null}
          </View>
        </View>
      </Modal>

      <UserProfileModal
        username={viewingUser}
        theme={theme}
        posts={posts}
        onClose={() => setViewingUser(null)}
        onMessageUser={() => setViewingUser(null)}
        subscribedAuthors={subscribedAuthors}
        onToggleSubscribe={onToggleSubscribe}
        onBlockUser={onBlockUser}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 50, paddingBottom: 6,
  },
  topIconBtn: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
  },

  headerRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: 16, marginTop: 6,
  },
  thoughtBubble: {
    width: 84, paddingVertical: 7, paddingHorizontal: 6,
    borderRadius: 14, borderWidth: 1, alignItems: 'center',
    marginBottom: 4,
  },
  avatarWrap: { position: 'relative' },
  avatarRing: {
    width: 88, height: 88, borderRadius: 44,
    borderWidth: 2, padding: 3,
    justifyContent: 'center', alignItems: 'center',
  },
  avatar: {
    width: 78, height: 78, borderRadius: 39,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarImg: { width: 78, height: 78, borderRadius: 39 },
  avatarLetter: { color: '#FFF', fontSize: 30, fontWeight: '900' },
  avatarPlus: {
    position: 'absolute', bottom: -2, right: -2,
    width: 26, height: 26, borderRadius: 13,
    borderWidth: 2, justifyContent: 'center', alignItems: 'center',
  },
  onlineDot: {
    position: 'absolute', top: 4, right: 4,
    width: 16, height: 16, borderRadius: 8, borderWidth: 3,
  },

  username: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
  verified: {
    width: 17, height: 17, borderRadius: 9,
    justifyContent: 'center', alignItems: 'center',
  },
  name: { fontSize: 14, fontWeight: '600', marginTop: 2, opacity: 0.85 },
  statsRow: { flexDirection: 'row', marginTop: 12, gap: 18 },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: 17, fontWeight: '900', letterSpacing: -0.3 },
  statLabel: { fontSize: 11, fontWeight: '600', marginTop: 1 },

  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 12, borderWidth: 1, alignSelf: 'flex-start',
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },

  buttonsRow: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, marginTop: 16,
  },
  btn: {
    flex: 1, paddingVertical: 12, borderRadius: 12,
    alignItems: 'center', borderWidth: 1,
  },
  btnText: { fontSize: 13, fontWeight: '800' },
  btnSmall: {
    width: 44, paddingVertical: 12, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: '900', letterSpacing: -0.3 },

  suggestCard: {
    width: 148, borderRadius: 18, borderWidth: 1,
    padding: 12,
  },
  suggestTop: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: 10,
  },
  suggestAvatar: {
    width: 46, height: 46, borderRadius: 23,
    justifyContent: 'center', alignItems: 'center',
  },
  suggestAvatarLetter: { color: '#FFF', fontSize: 18, fontWeight: '900' },
  suggestName: { fontSize: 13, fontWeight: '800' },
  suggestMutual: { fontSize: 11, fontWeight: '500', marginTop: 2 },
  suggestBtn: {
    marginTop: 10, paddingVertical: 9, borderRadius: 10,
    alignItems: 'center', borderWidth: 1,
  },

  tabsRow: {
    flexDirection: 'row', marginTop: 24, marginHorizontal: 16,
    borderBottomWidth: 1,
  },
  tabBtn: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 13, position: 'relative',
  },
  tabLine: {
    position: 'absolute', bottom: -1, left: '30%', right: '30%',
    height: 2, borderRadius: 1,
  },

  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between', paddingHorizontal: 12, marginTop: 14,
  },
  gridCard: {
    width: '48.5%', height: 190, borderRadius: 16, padding: 11,
    justifyContent: 'space-between', marginBottom: 10, overflow: 'hidden',
  },
  gridShade: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: '58%',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  gridTopRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 2,
  },
  gridBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
  },
  gridBadgeText: { color: '#FFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  gridPlayBadge: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
  },
  gridTitle: {
    color: '#FFF', fontSize: 12, fontWeight: '700', lineHeight: 16, zIndex: 2,
  },
  gridFooter: {
    flexDirection: 'row', alignItems: 'center', gap: 4, zIndex: 2,
  },
  gridFooterText: { color: 'rgba(255,255,255,0.95)', fontSize: 11, fontWeight: '800' },

  emptyWrap: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 20 },
  emptyCard: {
    width: '100%', borderRadius: 20, borderWidth: 1,
    padding: 26, alignItems: 'center',
  },
  emptyLock: {
    width: 68, height: 68, borderRadius: 34,
    justifyContent: 'center', alignItems: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', marginTop: 14 },
  emptySubtitle: {
    fontSize: 13, textAlign: 'center', marginTop: 6,
    lineHeight: 18, paddingHorizontal: 20,
  },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  centerBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 20 },
  bottomSheet: {
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 20, paddingBottom: 30, paddingTop: 12,
    height: '70%', borderWidth: 1, borderBottomWidth: 0,
  },
  sheetHandleWrap: { alignItems: 'center', paddingBottom: 14 },
  sheetHandle: { width: 40, height: 4, borderRadius: 2 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sheetTitle: { fontSize: 20, fontWeight: '900', letterSpacing: -0.3 },

  personRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 0.5 },
  personAvatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  personAvatarLetter: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  personName: { fontSize: 14, fontWeight: '700' },
  personHandle: { fontSize: 12, marginTop: 1 },

  editCard: { borderRadius: 24, padding: 22, borderWidth: 1 },
  editHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  editTitle: { fontSize: 19, fontWeight: '900', letterSpacing: -0.3 },
  editAvatarRing: {
    width: 96, height: 96, borderRadius: 48,
    borderWidth: 2, padding: 3,
    justifyContent: 'center', alignItems: 'center',
  },
  editAvatarImg: { width: 86, height: 86, borderRadius: 43 },
  editAvatarFallback: {
    width: 86, height: 86, borderRadius: 43,
    justifyContent: 'center', alignItems: 'center',
  },
  editAvatarLetter: { color: '#FFF', fontSize: 30, fontWeight: '900' },

  fieldLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, marginBottom: 6 },
  fieldInput: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12, fontSize: 15 },
  fieldMultiline: { minHeight: 78, textAlignVertical: 'top' },
  fieldWithPrefix: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, marginBottom: 12,
  },
  fieldPrefix: { fontSize: 15, marginRight: 2 },
  fieldPrefixInput: { flex: 1, paddingVertical: 12, fontSize: 15 },
  counter: { fontSize: 11, textAlign: 'right', marginBottom: 14 },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 15, borderRadius: 14, marginTop: 6,
  },
  primaryBtnText: { color: '#FFF', fontWeight: '800', fontSize: 15, marginLeft: 8 },

  viewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  viewAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  viewAvatarImg: { width: 40, height: 40, borderRadius: 20 },
  viewAvatarLetter: { color: '#FFF', fontWeight: '900', fontSize: 15 },
  viewName: { fontSize: 15, fontWeight: '800' },
  viewMeta: { fontSize: 12, marginTop: 1 },
  viewMedia: { borderRadius: 18, overflow: 'hidden', marginBottom: 16 },
  viewMediaFallback: { height: 300, justifyContent: 'center', alignItems: 'center' },
  viewMediaFallbackText: { color: '#FFF', fontSize: 18, fontWeight: '900', letterSpacing: 1 },
  viewCaption: { fontSize: 15, lineHeight: 22, fontWeight: '500' },
  viewMetrics: { flexDirection: 'row', gap: 16, marginTop: 16, paddingTop: 14, borderTopWidth: 0.5 },
  viewMetric: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  viewMetricValue: { fontSize: 14, fontWeight: '700' },
});
