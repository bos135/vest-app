import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  StyleSheet, useWindowDimensions, Image, Animated, Easing, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import SettingsModal from './SettingsModal';
import UserProfileModal from './UserProfileModal';
import {
  IconSettings, IconClose, IconChevronRight, IconImage, IconFilm, IconPlay,
  IconBookmark, IconHeart, IconComment, IconCheck, IconMore, IconPlus, IconLock,
  IconEyeOff, IconSend,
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
  const slide = useRef(new Animated.Value(16)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 360, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  const followingPeople = subscribedAuthors.map((handle, idx) => ({
    handle,
    name: handle.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase()),
    color: ACCENTS[idx % ACCENTS.length],
  }));

  const myPosts = posts.filter((p) => String(p.author || '').replace('@', '') === 'vest_creator');
  const myReels = reels.filter((r) => String(r.author || '').replace('@', '') === 'vest_creator');
  const savedItems = [...posts, ...reels]
    .filter((it) => savedPosts.includes(it.id))
    .map((it) => ({
      ...it,
      _isReel: reels.some((r) => r.id === it.id),
    }));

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
        quality: 1,
        allowsEditing: true,
        aspect: [1, 1],
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      let uri = asset.uri;
      try {
        const dest = FileSystem.cacheDirectory + `avatar_${Date.now()}.jpg`;
        await FileSystem.copyAsync({ from: asset.uri, to: dest });
        uri = dest;
      } catch (e) {}
      if (setUserAvatar) setUserAvatar(uri);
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
  const totalCount = myPosts.length + myReels.length;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ paddingBottom: 130 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Плавающая шапка */}
      <View style={styles.headerBar}>
        <View style={styles.headerLeft}>
          <View style={[styles.brandMark, { backgroundColor: theme.primary }]}>
            <Text style={styles.brandLetter}>V</Text>
          </View>
          <Text style={[styles.brandTitle, { color: theme.text }]}>Vest</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={[styles.headerIconBtn, { backgroundColor: theme.surface, borderColor: theme.border }]} activeOpacity={0.75}>
            <IconMore size={18} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerIconBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => setSettingsOpen(true)}
            activeOpacity={0.75}
          >
            <IconSettings size={18} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Аватар + имя */}
      <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }], alignItems: 'center', marginTop: 8 }}>
        <TouchableOpacity onPress={pickAvatar} activeOpacity={0.9} style={styles.avatarOuter}>
          <View style={[styles.avatarGlow, { backgroundColor: theme.primary }]} />
          <View style={[styles.avatarRing, { borderColor: theme.primary }]}>
            <View style={[styles.avatarRing2, { borderColor: theme.accent }]}>
              {userAvatar ? (
                <Image source={{ uri: userAvatar }} style={styles.avatarImg} />
              ) : (
                <View style={[styles.avatarFallback, { backgroundColor: theme.primary }]}>
                  <Text style={styles.avatarLetter}>{(userName[0] || 'V').toUpperCase()}</Text>
                </View>
              )}
            </View>
          </View>
          <View style={[styles.avatarPlus, { backgroundColor: theme.primary, borderColor: theme.bg }]}>
            <IconPlus size={14} color="#FFF" />
          </View>
        </TouchableOpacity>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 }}>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>{userName}</Text>
          {subscribedAuthors.length > 0 ? (
            <View style={[styles.verified, { backgroundColor: theme.primary }]}>
              <IconCheck size={10} color="#FFF" />
            </View>
          ) : null}
        </View>

        <Text style={[styles.handle, { color: theme.textSec }]}>{userHandle}</Text>

        {userBio ? (
          <Text style={[styles.bio, { color: theme.text }]} numberOfLines={3}>{userBio}</Text>
        ) : null}

        {isPrivateAccount ? (
          <View style={[styles.privatePill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <IconLock size={11} color={theme.textSec} />
            <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '700' }}>Закрытый профиль</Text>
          </View>
        ) : null}
      </Animated.View>
      {/* Стеклянные карточки статистики */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <IconImage size={16} color={theme.primary} />
          <Text style={[styles.statValue, { color: theme.text }]}>{totalCount}</Text>
          <Text style={[styles.statLabel, { color: theme.textSec }]}>публикации</Text>
        </View>
        <TouchableOpacity
          style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => setMyListModal('followers')}
          activeOpacity={0.75}
        >
          <IconHeart size={16} color={theme.danger} filled />
          <Text style={[styles.statValue, { color: theme.text }]}>1 280</Text>
          <Text style={[styles.statLabel, { color: theme.textSec }]}>подписчики</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => setMyListModal('following')}
          activeOpacity={0.75}
        >
          <IconSend size={16} color={theme.accent} />
          <Text style={[styles.statValue, { color: theme.text }]}>
            {hideFollowingList ? '—' : subscribedAuthors.length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.textSec }]}>подписки</Text>
        </TouchableOpacity>
      </View>

      {/* Кнопки действий */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          onPress={() => setEditModal(true)}
          activeOpacity={0.85}
          style={[styles.primaryAction, { backgroundColor: theme.primary }]}
        >
          <Text style={styles.primaryActionText}>Редактировать профиль</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.iconAction, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <IconSend size={17} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Возможно знакомые */}
      {suggestedVisible.length > 0 ? (
        <View style={{ marginTop: 26 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Возможно знакомые</Text>
            <TouchableOpacity activeOpacity={0.7} onPress={() => setMyListModal('suggested')}>
              <Text style={{ color: theme.primary, fontSize: 13, fontWeight: '700' }}>Все</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
          >
            {suggestedVisible.map((s) => {
              const followed = subscribedAuthors.includes(s.handle);
              return (
                <View
                  key={s.handle}
                  style={[styles.suggestCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                >
                  <View style={styles.suggestTop}>
                    <TouchableOpacity onPress={() => setViewingUser(s.handle)} activeOpacity={0.85}>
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

                  <TouchableOpacity onPress={() => setViewingUser(s.handle)} activeOpacity={0.85}>
                    <Text style={[styles.suggestName, { color: theme.text }]} numberOfLines={1}>
                      {s.name}
                    </Text>
                    <Text style={[styles.suggestMutual, { color: theme.textSec }]} numberOfLines={1}>
                      {s.mutual > 0 ? `${s.mutual} общих подписчиков` : 'Новый аккаунт'}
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

      {/* Сегмент-вкладки */}
      <View style={[styles.segmentWrap, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        {[
          { key: 'posts', label: 'Посты' },
          { key: 'reels', label: 'Рилсы' },
          { key: 'saved', label: 'Сохранённое' },
        ].map((t) => {
          const active = tab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setTab(t.key)}
              activeOpacity={0.75}
              style={[
                styles.segmentItem,
                active && { backgroundColor: theme.card },
              ]}
            >
              <Text style={{
                color: active ? theme.text : theme.textSec,
                fontWeight: active ? '800' : '600',
                fontSize: 13,
              }}>
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Мозаичная сетка */}
      {gridData.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={[styles.emptyIconWrap, { backgroundColor: theme.card }]}>
              {tab === 'posts' ? (
                <IconImage size={26} color={theme.textSec} />
              ) : tab === 'reels' ? (
                <IconFilm size={26} color={theme.textSec} />
              ) : (
                <IconBookmark size={26} color={theme.textSec} />
              )}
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
                : 'Сохраняйте посты закладкой, чтобы вернуться к ним позже'}
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.mosaic}>
          {gridData.map((item, idx) => {
            const isReel = tab === 'reels' || item._isReel;
            const isWide = idx === 0;
            const bg = isReel ? (item.bg || theme.accent) : (item.color || theme.primary);
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.88}
                onPress={() => setViewingItem(item)}
                style={[
                  styles.mosaicCard,
                  isWide ? styles.mosaicWide : styles.mosaicHalf,
                  { backgroundColor: bg },
                ]}
              >
                {item.mediaUri ? (
                  <Image source={{ uri: item.mediaUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                ) : null}
                <View style={styles.mosaicShade} />

                <View style={styles.mosaicTop}>
                  <View style={styles.mosaicBadge}>
                    {isReel ? <IconFilm size={10} color="#FFF" /> : <IconImage size={10} color="#FFF" />}
                    <Text style={styles.mosaicBadgeText}>{isReel ? 'РИЛС' : (item.type || 'ПОСТ')}</Text>
                  </View>
                  {isReel ? (
                    <View style={styles.mosaicPlay}>
                      <IconPlay size={11} color="#FFF" />
                    </View>
                  ) : null}
                </View>

                <View>
                  <Text style={[styles.mosaicTitle, isWide && { fontSize: 16, lineHeight: 21 }]} numberOfLines={isWide ? 3 : 2}>
                    {isReel ? (item.title || '') : (item.caption || '')}
                  </Text>
                  <View style={styles.mosaicMeta}>
                    <IconHeart size={10} color="rgba(255,255,255,0.92)" filled />
                    <Text style={styles.mosaicMetaText}>{item.likes || 0}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Модалка списков */}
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
                  : `Подписки · ${subscribedAuthors.length}`}
              </Text>
              <TouchableOpacity onPress={() => setMyListModal(null)} hitSlop={12}>
                <IconClose size={20} color={theme.textSec} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ marginTop: 6 }} showsVerticalScrollIndicator={false}>
              {myListModal === 'following' && hideFollowingList ? (
                <View style={styles.emptyWrap}>
                  <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <View style={[styles.emptyIconWrap, { backgroundColor: theme.surface }]}>
                      <IconEyeOff size={24} color={theme.textSec} />
                    </View>
                    <Text style={[styles.emptyTitle, { color: theme.text }]}>Список скрыт</Text>
                    <Text style={[styles.emptySubtitle, { color: theme.textSec }]}>
                      Отключите «Скрыть подписки» в приватности, чтобы снова их видеть.
                    </Text>
                  </View>
                </View>
              ) : myListModal === 'suggested' ? (
                suggestedVisible.map((s) => {
                  const followed = subscribedAuthors.includes(s.handle);
                  return (
                    <View key={s.handle} style={[styles.personRow, { borderBottomColor: theme.border }]}>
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
                        style={[styles.personBtn, {
                          backgroundColor: followed ? 'transparent' : theme.primary,
                          borderColor: followed ? theme.border : theme.primary,
                        }]}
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
                    <IconChevronRight size={16} color={theme.textSec} />
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
      {/* Модалка редактирования */}
      <Modal visible={editModal} transparent animationType="fade" onRequestClose={() => setEditModal(false)}>
        <View style={styles.centerBackdrop}>
          <View style={[styles.editCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.editHeader}>
              <Text style={[styles.editTitle, { color: theme.text }]}>Редактировать профиль</Text>
              <TouchableOpacity onPress={() => setEditModal(false)} hitSlop={12}>
                <IconClose size={20} color={theme.textSec} />
              </TouchableOpacity>
            </View>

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

      {/* Модалка просмотра своей карточки */}
      <Modal visible={viewingItem !== null} transparent animationType="slide" onRequestClose={() => setViewingItem(null)}>
        <View style={styles.modalBackdrop}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setViewingItem(null)} />
          <View style={[styles.bottomSheet, { backgroundColor: theme.surface, borderColor: theme.border, height: '84%' }]}>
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
                      {(tab === 'reels' || viewingItem._isReel) ? 'Рилс' : (viewingItem.type || 'Пост')} • {viewingItem.likes || 0} ❤️
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setViewingItem(null)} hitSlop={12}>
                    <IconClose size={20} color={theme.textSec} />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  <View style={[styles.viewMedia, { backgroundColor: theme.card }]}>
                    {viewingItem.mediaUri ? (
                      <Image source={{ uri: viewingItem.mediaUri }} style={{ width: '100%', height: 320 }} resizeMode="contain" />
                    ) : (
                      <View style={[styles.viewMediaFallback, {
                        backgroundColor: (tab === 'reels' || viewingItem._isReel)
                          ? (viewingItem.bg || theme.accent)
                          : (viewingItem.color || theme.primary),
                      }]}>
                        <Text style={styles.viewMediaFallbackText}>
                          {(tab === 'reels' || viewingItem._isReel) ? 'РИЛС' : (viewingItem.type || 'ПОСТ')}
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text style={[styles.viewCaption, { color: theme.text }]}>
                    {(tab === 'reels' || viewingItem._isReel) ? viewingItem.title : viewingItem.caption}
                  </Text>

                  <View style={[styles.viewMetrics, { borderTopColor: theme.border }]}>
                    <View style={styles.viewMetric}>
                      <IconHeart size={16} color={theme.danger} filled />
                      <Text style={[styles.viewMetricValue, { color: theme.text }]}>{viewingItem.likes || 0}</Text>
                    </View>
                    {(tab === 'reels' || viewingItem._isReel) ? (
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
  headerBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 18, paddingTop: 52, paddingBottom: 8,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: {
    width: 28, height: 28, borderRadius: 9,
    justifyContent: 'center', alignItems: 'center',
  },
  brandLetter: { color: '#FFF', fontSize: 14, fontWeight: '900' },
  brandTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.4 },
  headerIconBtn: {
    width: 38, height: 38, borderRadius: 19,
    borderWidth: 1, justifyContent: 'center', alignItems: 'center',
  },

  avatarOuter: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  avatarGlow: {
    position: 'absolute', width: 132, height: 132, borderRadius: 66,
    opacity: 0.14,
  },
  avatarRing: {
    width: 124, height: 124, borderRadius: 62,
    borderWidth: 2, padding: 4,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarRing2: {
    width: 112, height: 112, borderRadius: 56,
    borderWidth: 2, padding: 3,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarImg: { width: 100, height: 100, borderRadius: 50 },
  avatarFallback: {
    width: 100, height: 100, borderRadius: 50,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarLetter: { color: '#FFF', fontSize: 38, fontWeight: '900' },
  avatarPlus: {
    position: 'absolute', bottom: 6, right: 6,
    width: 32, height: 32, borderRadius: 16,
    borderWidth: 3, justifyContent: 'center', alignItems: 'center',
  },

  name: { fontSize: 24, fontWeight: '900', letterSpacing: -0.6 },
  verified: {
    width: 18, height: 18, borderRadius: 9,
    justifyContent: 'center', alignItems: 'center',
  },
  handle: { fontSize: 14, fontWeight: '600', marginTop: 2 },
  bio: {
    fontSize: 14, textAlign: 'center', marginTop: 10,
    paddingHorizontal: 40, lineHeight: 20, fontWeight: '500',
  },
  privatePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 12, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 12, borderWidth: 1,
  },

  statsGrid: {
    flexDirection: 'row', gap: 10,
    paddingHorizontal: 16, marginTop: 22,
  },
  statCard: {
    flex: 1, borderRadius: 18, borderWidth: 1,
    paddingVertical: 14, paddingHorizontal: 8,
    alignItems: 'center', gap: 4,
  },
  statValue: { fontSize: 18, fontWeight: '900', letterSpacing: -0.4 },
  statLabel: { fontSize: 11, fontWeight: '600' },

  actionsRow: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, marginTop: 14,
  },
  primaryAction: {
    flex: 1, paddingVertical: 14, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  primaryActionText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
  iconAction: {
    width: 48, paddingVertical: 14, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '900', letterSpacing: -0.3 },

  suggestCard: {
    width: 152, borderRadius: 20, borderWidth: 1,
    padding: 12,
  },
  suggestTop: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: 10,
  },
  suggestAvatar: {
    width: 48, height: 48, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center',
  },
  suggestAvatarLetter: { color: '#FFF', fontSize: 18, fontWeight: '900' },
  suggestName: { fontSize: 13, fontWeight: '800' },
  suggestMutual: { fontSize: 11, fontWeight: '500', marginTop: 2 },
  suggestBtn: {
    marginTop: 10, paddingVertical: 9, borderRadius: 11,
    alignItems: 'center', borderWidth: 1,
  },

  segmentWrap: {
    flexDirection: 'row',
    marginHorizontal: 16, marginTop: 26,
    borderRadius: 14, borderWidth: 1, padding: 4,
  },
  segmentItem: {
    flex: 1, paddingVertical: 9, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },

  mosaic: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between', paddingHorizontal: 14, marginTop: 14,
  },
  mosaicCard: {
    borderRadius: 18, padding: 12,
    justifyContent: 'space-between', marginBottom: 10, overflow: 'hidden',
  },
  mosaicWide: { width: '100%', height: 230 },
  mosaicHalf: { width: '48.5%', height: 175 },
  mosaicShade: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  mosaicTop: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 2,
  },
  mosaicBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
  },
  mosaicBadgeText: { color: '#FFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  mosaicPlay: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
  },
  mosaicTitle: {
    color: '#FFF', fontSize: 12, fontWeight: '700', lineHeight: 16, zIndex: 2,
  },
  mosaicMeta: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, zIndex: 2,
  },
  mosaicMetaText: { color: 'rgba(255,255,255,0.95)', fontSize: 10, fontWeight: '800' },

  emptyWrap: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 16 },
  emptyCard: {
    width: '100%', borderRadius: 20, borderWidth: 1,
    padding: 26, alignItems: 'center',
  },
  emptyIconWrap: {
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
  personAvatar: { width: 42, height: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  personAvatarLetter: { color: '#FFF', fontWeight: '800', fontSize: 15 },
  personName: { fontSize: 14, fontWeight: '700' },
  personHandle: { fontSize: 12, marginTop: 1 },
  personBtn: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1,
  },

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

  fieldLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1.3, marginBottom: 6 },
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
  viewAvatar: { width: 40, height: 40, borderRadius: 14, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  viewAvatarImg: { width: 40, height: 40, borderRadius: 14 },
  viewAvatarLetter: { color: '#FFF', fontWeight: '900', fontSize: 15 },
  viewName: { fontSize: 15, fontWeight: '800' },
  viewMeta: { fontSize: 12, marginTop: 1 },
  viewMedia: { borderRadius: 18, overflow: 'hidden', marginBottom: 16 },
  viewMediaFallback: { height: 320, justifyContent: 'center', alignItems: 'center' },
  viewMediaFallbackText: { color: '#FFF', fontSize: 18, fontWeight: '900', letterSpacing: 1 },
  viewCaption: { fontSize: 15, lineHeight: 22, fontWeight: '500' },
  viewMetrics: { flexDirection: 'row', gap: 16, marginTop: 16, paddingTop: 14, borderTopWidth: 0.5 },
  viewMetric: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  viewMetricValue: { fontSize: 14, fontWeight: '700' },
});
