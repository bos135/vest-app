import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  StyleSheet, useWindowDimensions, Image, Animated, Easing, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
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
  const slide = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 480, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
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
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Фон с градиентным свечением */}
      <LinearGradient
        colors={['#1B1030', '#0A0612', '#020103']}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.aurora} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Плавающая шапка (стекло) */}
        <BlurView intensity={40} tint="dark" style={styles.headerBlur}>
          <View style={styles.headerBar}>
            <View style={styles.headerLeft}>
              <LinearGradient
                colors={[theme.primary, theme.accent]}
                style={styles.brandMark}
              >
                <Text style={styles.brandLetter}>V</Text>
              </LinearGradient>
              <Text style={[styles.brandTitle, { color: '#FFF' }]}>Vest</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity style={styles.headerIconBtn} activeOpacity={0.75}>
                <IconMore size={18} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerIconBtn}
                onPress={() => setSettingsOpen(true)}
                activeOpacity={0.75}
              >
                <IconSettings size={18} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>

        {/* Аватар + имя */}
        <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }], alignItems: 'center', marginTop: 20 }}>
          <TouchableOpacity onPress={pickAvatar} activeOpacity={0.9} style={styles.avatarOuter}>
            <LinearGradient
              colors={[theme.primary, theme.accent, '#FFFFFF']}
              style={styles.avatarRing}
            >
              <View style={[styles.avatarRingInner, { backgroundColor: '#0A0612' }]}>
                {userAvatar ? (
                  <Image source={{ uri: userAvatar }} style={styles.avatarImg} />
                ) : (
                  <LinearGradient
                    colors={[theme.primary, theme.accent]}
                    style={styles.avatarFallback}
                  >
                    <Text style={styles.avatarLetter}>{(userName[0] || 'V').toUpperCase()}</Text>
                  </LinearGradient>
                )}
              </View>
            </LinearGradient>
            <View style={[styles.avatarPlus, { backgroundColor: theme.primary, borderColor: '#0A0612' }]}>
              <IconPlus size={14} color="#FFF" />
            </View>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18 }}>
            <Text style={[styles.name, { color: '#FFF' }]} numberOfLines={1}>{userName}</Text>
            {subscribedAuthors.length > 0 ? (
              <LinearGradient
                colors={[theme.primary, theme.accent]}
                style={styles.verified}
              >
                <IconCheck size={10} color="#FFF" />
              </LinearGradient>
            ) : null}
          </View>

          <Text style={[styles.handle, { color: 'rgba(255,255,255,0.55)' }]}>{userHandle}</Text>

          {userBio ? (
            <Text style={[styles.bio, { color: 'rgba(255,255,255,0.8)' }]} numberOfLines={3}>{userBio}</Text>
          ) : null}

          {isPrivateAccount ? (
            <View style={styles.privatePill}>
              <IconLock size={11} color="#FFF" />
              <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '700' }}>Закрытый профиль</Text>
            </View>
          ) : null}
        </Animated.View>
        {/* Стеклянная панель статистики */}
        <Animated.View style={{ opacity: fade, marginTop: 24, paddingHorizontal: 16 }}>
          <BlurView intensity={45} tint="dark" style={styles.statsBlur}>
            <View style={styles.statsGrid}>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{totalCount}</Text>
                <Text style={styles.statLabel}>публикации</Text>
              </View>
              <View style={styles.statDivider} />
              <TouchableOpacity style={styles.statCell} onPress={() => setMyListModal('followers')} activeOpacity={0.7}>
                <Text style={styles.statValue}>1 280</Text>
                <Text style={styles.statLabel}>подписчики</Text>
              </TouchableOpacity>
              <View style={styles.statDivider} />
              <TouchableOpacity style={styles.statCell} onPress={() => setMyListModal('following')} activeOpacity={0.7}>
                <Text style={styles.statValue}>
                  {hideFollowingList ? '—' : subscribedAuthors.length}
                </Text>
                <Text style={styles.statLabel}>подписки</Text>
              </TouchableOpacity>
            </View>
          </BlurView>
        </Animated.View>

        {/* Кнопки */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            onPress={() => setEditModal(true)}
            activeOpacity={0.85}
            style={{ flex: 1 }}
          >
            <LinearGradient
              colors={[theme.primary, theme.accent]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryAction}
            >
              <Text style={styles.primaryActionText}>Редактировать профиль</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.8} style={styles.glassIconBtn}>
            <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
            <IconSend size={17} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Возможно знакомые */}
        {suggestedVisible.length > 0 ? (
          <View style={{ marginTop: 28 }}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Возможно знакомые</Text>
              <TouchableOpacity activeOpacity={0.7} onPress={() => setMyListModal('suggested')}>
                <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '700' }}>Все</Text>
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
                  <BlurView key={s.handle} intensity={45} tint="dark" style={styles.suggestCard}>
                    <View style={styles.suggestTop}>
                      <TouchableOpacity onPress={() => setViewingUser(s.handle)} activeOpacity={0.85}>
                        <LinearGradient
                          colors={[s.color, theme.primary]}
                          style={styles.suggestAvatar}
                        >
                          <Text style={styles.suggestAvatarLetter}>{s.name[0].toUpperCase()}</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                      <TouchableOpacity
                        hitSlop={10}
                        onPress={() => setHiddenSuggested((prev) => [...prev, s.handle])}
                      >
                        <IconClose size={14} color="rgba(255,255,255,0.55)" />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={() => setViewingUser(s.handle)} activeOpacity={0.85}>
                      <Text style={styles.suggestName} numberOfLines={1}>{s.name}</Text>
                      <Text style={styles.suggestMutual} numberOfLines={1}>
                        {s.mutual > 0 ? `${s.mutual} общих подписчиков` : 'Новый аккаунт'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.suggestBtnWrap}
                      onPress={() => onToggleSubscribe && onToggleSubscribe(s.handle)}
                      activeOpacity={0.85}
                    >
                      {followed ? (
                        <View style={styles.suggestBtnFollowed}>
                          <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '800' }}>Вы подписаны</Text>
                        </View>
                      ) : (
                        <LinearGradient
                          colors={[theme.primary, theme.accent]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.suggestBtn}
                        >
                          <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '800' }}>Подписаться</Text>
                        </LinearGradient>
                      )}
                    </TouchableOpacity>
                  </BlurView>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {/* Сегмент-вкладки (стекло) */}
        <View style={styles.segmentOuter}>
          <BlurView intensity={45} tint="dark" style={styles.segmentWrap}>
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
                  style={styles.segmentItem}
                >
                  {active ? (
                    <LinearGradient
                      colors={[theme.primary, theme.accent]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.segmentActive}
                    >
                      <Text style={styles.segmentActiveText}>{t.label}</Text>
                    </LinearGradient>
                  ) : (
                    <Text style={styles.segmentText}>{t.label}</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </BlurView>
        </View>

        {/* Мозаичная сетка */}
        {gridData.length === 0 ? (
          <View style={styles.emptyWrap}>
            <BlurView intensity={40} tint="dark" style={styles.emptyCard}>
              <View style={styles.emptyIconWrap}>
                {tab === 'posts' ? (
                  <IconImage size={26} color="rgba(255,255,255,0.6)" />
                ) : tab === 'reels' ? (
                  <IconFilm size={26} color="rgba(255,255,255,0.6)" />
                ) : (
                  <IconBookmark size={26} color="rgba(255,255,255,0.6)" />
                )}
              </View>
              <Text style={styles.emptyTitle}>
                {tab === 'posts'
                  ? 'Пока нет постов'
                  : tab === 'reels'
                  ? 'Пока нет рилсов'
                  : 'Пока ничего не сохранено'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {tab === 'posts'
                  ? 'Нажмите + внизу, чтобы создать первую публикацию'
                  : tab === 'reels'
                  ? 'Нажмите + и выберите «Рилс», чтобы загрузить видео'
                  : 'Сохраняйте посты закладкой, чтобы вернуться к ним позже'}
              </Text>
            </BlurView>
          </View>
        ) : (
          <View style={styles.mosaic}>
            {gridData.map((item, idx) => {
              const isReel = tab === 'reels' || item._isReel;
              const isWide = idx === 0;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.9}
                  onPress={() => setViewingItem(item)}
                  style={[
                    styles.mosaicCard,
                    isWide ? styles.mosaicWide : styles.mosaicHalf,
                  ]}
                >
                  {item.mediaUri ? (
                    <Image source={{ uri: item.mediaUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                  ) : (
                    <LinearGradient
                      colors={isReel ? ['#6C5CE7', '#A855F7'] : ['#2563EB', '#7C3AED']}
                      style={StyleSheet.absoluteFill}
                    />
                  )}

                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.75)']}
                    style={styles.mosaicShade}
                  />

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
                      <IconHeart size={10} color="#FF6B81" filled />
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
            <View style={styles.bottomSheet}>
              <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
              <View style={styles.sheetHandleWrap}>
                <View style={styles.sheetHandle} />
              </View>

              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>
                  {myListModal === 'followers'
                    ? 'Подписчики'
                    : myListModal === 'suggested'
                    ? 'Возможно знакомые'
                    : hideFollowingList
                    ? 'Подписки скрыты'
                    : `Подписки · ${subscribedAuthors.length}`}
                </Text>
                <TouchableOpacity onPress={() => setMyListModal(null)} hitSlop={12}>
                  <IconClose size={20} color="rgba(255,255,255,0.6)" />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ marginTop: 6 }} showsVerticalScrollIndicator={false}>
                {myListModal === 'following' && hideFollowingList ? (
                  <View style={styles.emptyWrap}>
                    <View style={styles.emptyCardInner}>
                      <View style={styles.emptyIconWrap}>
                        <IconEyeOff size={24} color="rgba(255,255,255,0.6)" />
                      </View>
                      <Text style={[styles.emptyTitle, { fontSize: 15 }]}>Список скрыт</Text>
                      <Text style={[styles.emptySubtitle, { fontSize: 12 }]}>
                        Отключите «Скрыть подписки» в приватности, чтобы снова их видеть.
                      </Text>
                    </View>
                  </View>
                ) : myListModal === 'suggested' ? (
                  suggestedVisible.map((s) => {
                    const followed = subscribedAuthors.includes(s.handle);
                    return (
                      <View key={s.handle} style={styles.personRow}>
                        <TouchableOpacity
                          onPress={() => { setMyListModal(null); setViewingUser(s.handle); }}
                          activeOpacity={0.7}
                          style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
                        >
                          <LinearGradient colors={[s.color, theme.primary]} style={styles.personAvatar}>
                            <Text style={styles.personAvatarLetter}>{s.name[0]}</Text>
                          </LinearGradient>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.personName}>{s.name}</Text>
                            <Text style={styles.personHandle}>@{s.handle}</Text>
                          </View>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => onToggleSubscribe && onToggleSubscribe(s.handle)}
                          activeOpacity={0.8}
                        >
                          {followed ? (
                            <View style={styles.personBtnFollowed}>
                              <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '800' }}>Вы подписаны</Text>
                            </View>
                          ) : (
                            <LinearGradient colors={[theme.primary, theme.accent]} style={styles.personBtn}>
                              <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '800' }}>Подписаться</Text>
                            </LinearGradient>
                          )}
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
                      style={styles.personRow}
                    >
                      <LinearGradient colors={[person.color, theme.primary]} style={styles.personAvatar}>
                        <Text style={styles.personAvatarLetter}>{person.name[0]}</Text>
                      </LinearGradient>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.personName}>{person.name}</Text>
                        <Text style={styles.personHandle}>@{person.handle}</Text>
                      </View>
                      <IconChevronRight size={16} color="rgba(255,255,255,0.5)" />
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
            <View style={styles.editCard}>
              <BlurView intensity={65} tint="dark" style={StyleSheet.absoluteFill} />

              <View style={styles.editHeader}>
                <Text style={styles.editTitle}>Редактировать профиль</Text>
                <TouchableOpacity onPress={() => setEditModal(false)} hitSlop={12}>
                  <IconClose size={20} color="rgba(255,255,255,0.6)" />
                </TouchableOpacity>
              </View>

              <View style={{ alignItems: 'center', marginBottom: 18 }}>
                <TouchableOpacity onPress={pickAvatar} activeOpacity={0.85}>
                  <LinearGradient colors={[theme.primary, theme.accent]} style={styles.editAvatarRing}>
                    <View style={styles.editAvatarInner}>
                      {userAvatar ? (
                        <Image source={{ uri: userAvatar }} style={styles.editAvatarImg} />
                      ) : (
                        <LinearGradient colors={[theme.primary, theme.accent]} style={styles.editAvatarImgFallback}>
                          <Text style={styles.editAvatarLetter}>{(userName[0] || 'V').toUpperCase()}</Text>
                        </LinearGradient>
                      )}
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity onPress={pickAvatar} activeOpacity={0.7} style={{ marginTop: 10 }}>
                  <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '700' }}>
                    Сменить фото профиля
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.fieldLabel}>ИМЯ</Text>
              <TextInput
                value={userName}
                onChangeText={setUserName}
                placeholder="Имя"
                placeholderTextColor="rgba(255,255,255,0.35)"
                style={styles.fieldInput}
              />

              <Text style={styles.fieldLabel}>ЮЗЕРНЕЙМ</Text>
              <View style={styles.fieldWithPrefix}>
                <Text style={styles.fieldPrefix}>@</Text>
                <TextInput
                  value={userHandle.replace('@', '')}
                  onChangeText={(v) => setUserHandle('@' + v.replace(/^@/, '').toLowerCase())}
                  placeholder="username"
                  placeholderTextColor="rgba(255,255,255,0.35)"
                  autoCapitalize="none"
                  style={styles.fieldPrefixInput}
                />
              </View>

              <Text style={styles.fieldLabel}>О СЕБЕ</Text>
              <TextInput
                value={userBio}
                onChangeText={setUserBio}
                placeholder="Расскажите о себе..."
                placeholderTextColor="rgba(255,255,255,0.35)"
                multiline
                maxLength={150}
                style={[styles.fieldInput, styles.fieldMultiline]}
              />
              <Text style={styles.counter}>{userBio.length}/150</Text>

              <TouchableOpacity onPress={() => setEditModal(false)} activeOpacity={0.85}>
                <LinearGradient
                  colors={[theme.primary, theme.accent]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.primaryBtn}
                >
                  <IconCheck size={16} color="#FFF" />
                  <Text style={styles.primaryBtnText}>Сохранить</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Модалка просмотра своей карточки */}
        <Modal visible={viewingItem !== null} transparent animationType="slide" onRequestClose={() => setViewingItem(null)}>
          <View style={styles.modalBackdrop}>
            <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setViewingItem(null)} />
            <View style={[styles.bottomSheet, { height: '86%' }]}>
              <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
              <View style={styles.sheetHandleWrap}>
                <View style={styles.sheetHandle} />
              </View>

              {viewingItem ? (
                <>
                  <View style={styles.viewHeader}>
                    <LinearGradient colors={[theme.primary, theme.accent]} style={styles.viewAvatar}>
                      {userAvatar ? (
                        <Image source={{ uri: userAvatar }} style={styles.viewAvatarImg} />
                      ) : (
                        <Text style={styles.viewAvatarLetter}>{(userName[0] || 'V').toUpperCase()}</Text>
                      )}
                    </LinearGradient>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.viewName}>{userName}</Text>
                      <Text style={styles.viewMeta}>
                        {(tab === 'reels' || viewingItem._isReel) ? 'Рилс' : (viewingItem.type || 'Пост')} • {viewingItem.likes || 0} ❤️
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => setViewingItem(null)} hitSlop={12}>
                      <IconClose size={20} color="rgba(255,255,255,0.6)" />
                    </TouchableOpacity>
                  </View>

                  <ScrollView showsVerticalScrollIndicator={false}>
                    <View style={styles.viewMedia}>
                      {viewingItem.mediaUri ? (
                        <Image source={{ uri: viewingItem.mediaUri }} style={{ width: '100%', height: 340 }} resizeMode="contain" />
                      ) : (
                        <LinearGradient
                          colors={(tab === 'reels' || viewingItem._isReel)
                            ? ['#6C5CE7', '#A855F7']
                            : ['#2563EB', '#7C3AED']}
                          style={styles.viewMediaFallback}
                        >
                          <Text style={styles.viewMediaFallbackText}>
                            {(tab === 'reels' || viewingItem._isReel) ? 'РИЛС' : (viewingItem.type || 'ПОСТ')}
                          </Text>
                        </LinearGradient>
                      )}
                    </View>

                    <Text style={styles.viewCaption}>
                      {(tab === 'reels' || viewingItem._isReel) ? viewingItem.title : viewingItem.caption}
                    </Text>

                    <View style={styles.viewMetrics}>
                      <View style={styles.viewMetric}>
                        <IconHeart size={16} color="#FF6B81" filled />
                        <Text style={styles.viewMetricValue}>{viewingItem.likes || 0}</Text>
                      </View>
                      {(tab === 'reels' || viewingItem._isReel) ? (
                        <View style={styles.viewMetric}>
                          <IconPlay size={16} color={theme.accent} />
                          <Text style={styles.viewMetricValue}>{viewingItem.views || '0'}</Text>
                        </View>
                      ) : null}
                      <View style={[styles.viewMetric, { marginLeft: 'auto' }]}>
                        <IconComment size={16} color="rgba(255,255,255,0.5)" />
                        <Text style={[styles.viewMetricValue, { color: 'rgba(255,255,255,0.5)' }]}>0</Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  aurora: {
    position: 'absolute',
    top: -150,
    left: -80,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: '#6C5CE7',
    opacity: 0.18,
  },

  headerBlur: {
    paddingTop: 48,
    paddingBottom: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  headerBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: {
    width: 30, height: 30, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },
  brandLetter: { color: '#FFF', fontSize: 15, fontWeight: '900' },
  brandTitle: { fontSize: 19, fontWeight: '900', letterSpacing: -0.4 },
  headerIconBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center', alignItems: 'center',
  },

  avatarOuter: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  avatarRing: {
    width: 132, height: 132, borderRadius: 66,
    padding: 4,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#6C5CE7', shadowOpacity: 0.65, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 16,
  },
  avatarRingInner: {
    width: 124, height: 124, borderRadius: 62,
    padding: 4,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarImg: { width: 112, height: 112, borderRadius: 56 },
  avatarFallback: {
    width: 112, height: 112, borderRadius: 56,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarLetter: { color: '#FFF', fontSize: 42, fontWeight: '900' },
  avatarPlus: {
    position: 'absolute', bottom: 4, right: 4,
    width: 34, height: 34, borderRadius: 17,
    borderWidth: 3, justifyContent: 'center', alignItems: 'center',
  },

  name: { fontSize: 26, fontWeight: '900', letterSpacing: -0.7 },
  verified: {
    width: 20, height: 20, borderRadius: 10,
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
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },

  statsBlur: {
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  statsGrid: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 16,
  },
  statCell: { flex: 1, alignItems: 'center' },
  statValue: { color: '#FFF', fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
  statLabel: { color: 'rgba(255,255,255,0.55)', fontSize: 11, fontWeight: '600', marginTop: 2 },
  statDivider: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.12)' },

  actionsRow: {
    flexDirection: 'row', gap: 10,
    paddingHorizontal: 16, marginTop: 14,
  },
  primaryAction: {
    paddingVertical: 15, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#6C5CE7', shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 10,
  },
  primaryActionText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
  glassIconBtn: {
    width: 52, borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, marginBottom: 12,
  },
  sectionTitle: { color: '#FFF', fontSize: 17, fontWeight: '900', letterSpacing: -0.3 },

  suggestCard: {
    width: 156, borderRadius: 22, overflow: 'hidden',
    padding: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  suggestTop: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: 10,
  },
  suggestAvatar: {
    width: 50, height: 50, borderRadius: 18,
    justifyContent: 'center', alignItems: 'center',
  },
  suggestAvatarLetter: { color: '#FFF', fontSize: 19, fontWeight: '900' },
  suggestName: { color: '#FFF', fontSize: 13, fontWeight: '800' },
  suggestMutual: { color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: '500', marginTop: 2 },
  suggestBtnWrap: { marginTop: 10 },
  suggestBtn: {
    paddingVertical: 9, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  suggestBtnFollowed: {
    paddingVertical: 9, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },

  segmentOuter: { marginHorizontal: 16, marginTop: 28 },
  segmentWrap: {
    flexDirection: 'row',
    borderRadius: 18, overflow: 'hidden',
    padding: 4,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  segmentItem: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
  },
  segmentActive: {
    width: '100%', paddingVertical: 10, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  segmentActiveText: { color: '#FFF', fontWeight: '800', fontSize: 13 },
  segmentText: { color: 'rgba(255,255,255,0.55)', fontWeight: '600', fontSize: 13, paddingVertical: 10 },

  mosaic: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between', paddingHorizontal: 14, marginTop: 16,
  },
  mosaicCard: {
    borderRadius: 22, padding: 12,
    justifyContent: 'space-between', marginBottom: 10, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  mosaicWide: { width: '100%', height: 240 },
  mosaicHalf: { width: '48.5%', height: 180 },
  mosaicShade: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: '65%',
  },
  mosaicTop: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 2,
  },
  mosaicBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
  },
  mosaicBadgeText: { color: '#FFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  mosaicPlay: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: 'rgba(0,0,0,0.5)',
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
    width: '100%', borderRadius: 24, overflow: 'hidden',
    padding: 28, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  emptyCardInner: {
    width: '100%', padding: 28, alignItems: 'center',
  },
  emptyIconWrap: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center', alignItems: 'center',
  },
  emptyTitle: { color: '#FFF', fontSize: 16, fontWeight: '800', marginTop: 14 },
  emptySubtitle: {
    color: 'rgba(255,255,255,0.55)', fontSize: 13, textAlign: 'center', marginTop: 6,
    lineHeight: 18, paddingHorizontal: 20,
  },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  centerBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 20 },
  bottomSheet: {
    borderTopLeftRadius: 30, borderTopRightRadius: 30,
    overflow: 'hidden',
    paddingHorizontal: 20, paddingBottom: 30, paddingTop: 12,
    height: '72%',
    borderWidth: 1, borderBottomWidth: 0, borderColor: 'rgba(255,255,255,0.12)',
  },
  sheetHandleWrap: { alignItems: 'center', paddingBottom: 14 },
  sheetHandle: { width: 44, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)' },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sheetTitle: { color: '#FFF', fontSize: 20, fontWeight: '900', letterSpacing: -0.3 },

  personRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
    borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  personAvatar: {
    width: 44, height: 44, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  personAvatarLetter: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  personName: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  personHandle: { color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 1 },
  personBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12,
  },
  personBtnFollowed: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },

  editCard: {
    borderRadius: 28, overflow: 'hidden',
    padding: 24,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  editHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  editTitle: { color: '#FFF', fontSize: 20, fontWeight: '900', letterSpacing: -0.3 },
  editAvatarRing: {
    width: 100, height: 100, borderRadius: 50,
    padding: 3,
    justifyContent: 'center', alignItems: 'center',
  },
  editAvatarInner: {
    width: 94, height: 94, borderRadius: 47,
    backgroundColor: '#0A0612',
    padding: 3,
    justifyContent: 'center', alignItems: 'center',
  },
  editAvatarImg: { width: 88, height: 88, borderRadius: 44 },
  editAvatarImgFallback: {
    width: 88, height: 88, borderRadius: 44,
    justifyContent: 'center', alignItems: 'center',
  },
  editAvatarLetter: { color: '#FFF', fontSize: 32, fontWeight: '900' },

  fieldLabel: {
    color: 'rgba(255,255,255,0.55)', fontSize: 10, fontWeight: '800',
    letterSpacing: 1.3, marginBottom: 6,
  },
  fieldInput: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14, padding: 12, marginBottom: 12,
    color: '#FFF', fontSize: 15,
  },
  fieldMultiline: { minHeight: 78, textAlignVertical: 'top' },
  fieldWithPrefix: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14, paddingHorizontal: 12, marginBottom: 12,
  },
  fieldPrefix: { color: 'rgba(255,255,255,0.55)', fontSize: 15, marginRight: 2 },
  fieldPrefixInput: { flex: 1, paddingVertical: 12, color: '#FFF', fontSize: 15 },
  counter: { color: 'rgba(255,255,255,0.45)', fontSize: 11, textAlign: 'right', marginBottom: 14 },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 15, borderRadius: 16, marginTop: 6,
    shadowColor: '#6C5CE7', shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 10,
  },
  primaryBtnText: { color: '#FFF', fontWeight: '800', fontSize: 15, marginLeft: 8 },

  viewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  viewAvatar: {
    width: 42, height: 42, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
  },
  viewAvatarImg: { width: 42, height: 42, borderRadius: 16 },
  viewAvatarLetter: { color: '#FFF', fontWeight: '900', fontSize: 16 },
  viewName: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  viewMeta: { color: 'rgba(255,255,255,0.55)', fontSize: 12, marginTop: 1 },
  viewMedia: {
    borderRadius: 20, overflow: 'hidden', marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  viewMediaFallback: { height: 340, justifyContent: 'center', alignItems: 'center' },
  viewMediaFallbackText: { color: '#FFF', fontSize: 20, fontWeight: '900', letterSpacing: 1 },
  viewCaption: { color: '#FFF', fontSize: 15, lineHeight: 22, fontWeight: '500' },
  viewMetrics: {
    flexDirection: 'row', gap: 16, marginTop: 16, paddingTop: 14,
    borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.1)',
  },
  viewMetric: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  viewMetricValue: { color: '#FFF', fontSize: 14, fontWeight: '700' },
});
