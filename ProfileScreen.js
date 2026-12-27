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
  const slide = useRef(new Animated.Value(14)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 340, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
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
        quality: 0.85,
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
  const totalCount = myPosts.length + myReels.length;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ====== ВЕРХНЯЯ СТРОКА ====== */}
      <View style={styles.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={[styles.brand, { color: theme.text }]}>VEST</Text>
          <View style={[styles.brandDot, { backgroundColor: theme.primary }]} />
          <Text style={[styles.brandHandle, { color: theme.textSec }]} numberOfLines={1}>
            {userHandle}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <TouchableOpacity style={styles.topIconBtn} activeOpacity={0.7} onPress={() => setEditModal(true)}>
            <IconMore size={20} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.topIconBtn} activeOpacity={0.7} onPress={() => setSettingsOpen(true)}>
            <IconSettings size={20} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ====== ГЛАВНЫЙ БЛОК ====== */}
      <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
        <View style={styles.heroRow}>
          {/* Квадратный аватар */}
          <TouchableOpacity onPress={pickAvatar} activeOpacity={0.85} style={styles.avatarBox}>
            {userAvatar ? (
              <Image source={{ uri: userAvatar }} style={styles.avatarSquare} />
            ) : (
              <View style={[styles.avatarSquare, styles.avatarSquareFallback, { backgroundColor: theme.primary }]}>
                <Text style={styles.avatarLetter}>{(userName[0] || 'V').toUpperCase()}</Text>
              </View>
            )}
            <View style={[styles.avatarBadge, { backgroundColor: theme.bg, borderColor: theme.border }]}>
              <IconCheck size={10} color={theme.primary} />
            </View>
          </TouchableOpacity>

          {/* Имя + номер + спек */}
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={[styles.nameBig, { color: theme.text }]} numberOfLines={2}>
              {userName}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
              <Text style={[styles.issue, { color: theme.textSec }]}>№ {String(totalCount).padStart(3, '0')}</Text>
              <View style={[styles.issueLine, { backgroundColor: theme.border }]} />
              <Text style={[styles.issue, { color: theme.textSec }]}>Vest / 2027</Text>
            </View>

            <View style={styles.specRow}>
              <TouchableOpacity style={styles.specItem} activeOpacity={0.7} onPress={() => setTab('posts')}>
                <Text style={[styles.specNum, { color: theme.text }]}>{totalCount}</Text>
                <Text style={[styles.specLabel, { color: theme.textSec }]}>публикаций</Text>
              </TouchableOpacity>
              <View style={[styles.specDivider, { backgroundColor: theme.border }]} />
              <TouchableOpacity style={styles.specItem} activeOpacity={0.7} onPress={() => setMyListModal('followers')}>
                <Text style={[styles.specNum, { color: theme.text }]}>1 280</Text>
                <Text style={[styles.specLabel, { color: theme.textSec }]}>подписчиков</Text>
              </TouchableOpacity>
              <View style={[styles.specDivider, { backgroundColor: theme.border }]} />
              <TouchableOpacity style={styles.specItem} activeOpacity={0.7} onPress={() => setMyListModal('following')}>
                <Text style={[styles.specNum, { color: theme.text }]}>
                  {hideFollowingList ? '—' : subscribedAuthors.length}
                </Text>
                <Text style={[styles.specLabel, { color: theme.textSec }]}>подписок</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Био как лид */}
        <View style={{ paddingHorizontal: 20, marginTop: 18 }}>
          {userBio ? (
            <Text style={[styles.bioLead, { color: theme.text }]}>
              {userBio}
            </Text>
          ) : (
            <TouchableOpacity onPress={() => setEditModal(true)} activeOpacity={0.7}>
              <Text style={[styles.bioLead, { color: theme.textSec }]}>
                Добавьте описание — одна строка о себе.
              </Text>
            </TouchableOpacity>
          )}

          {isPrivateAccount ? (
            <View style={[styles.privatePill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <IconLock size={11} color={theme.textSec} />
              <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '700' }}>Закрытый профиль</Text>
            </View>
          ) : null}
        </View>

        {/* Кнопки: широкая + две квадратные */}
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
            style={[styles.squareAction, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <IconSend size={16} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setSettingsOpen(true)}
            style={[styles.squareAction, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <IconSettings size={16} color={theme.text} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Тонкая линия */}
      <View style={[styles.hr, { backgroundColor: theme.border }]} />
              {/* ====== ВОЗМОЖНО ЗНАКОМЫЕ (лента без карточек) ====== */}
      {suggestedVisible.length > 0 ? (
        <View style={{ marginTop: 18 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.textSec }]}>ВОЗМОЖНО ЗНАКОМЫЕ</Text>
            <TouchableOpacity activeOpacity={0.7} onPress={() => setMyListModal('suggested')}>
              <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '800' }}>Все</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 16 }}
          >
            {suggestedVisible.map((s) => {
              const followed = subscribedAuthors.includes(s.handle);
              return (
                <View key={s.handle} style={styles.peopleItem}>
                  <TouchableOpacity
                    onPress={() => setViewingUser(s.handle)}
                    activeOpacity={0.85}
                    style={styles.peopleAvatarWrap}
                  >
                    <View style={[styles.peopleAvatar, { backgroundColor: s.color }]}>
                      <Text style={styles.peopleAvatarLetter}>{s.name[0].toUpperCase()}</Text>
                    </View>
                    <TouchableOpacity
                      hitSlop={8}
                      style={[styles.peopleFollowBtn, { backgroundColor: followed ? theme.card : theme.primary, borderColor: theme.bg }]}
                      onPress={() => onToggleSubscribe && onToggleSubscribe(s.handle)}
                    >
                      <Text style={{ color: followed ? theme.text : '#FFF', fontSize: 12, fontWeight: '900' }}>
                        {followed ? '✓' : '+'}
                      </Text>
                    </TouchableOpacity>
                  </TouchableOpacity>
                  <Text style={[styles.peopleName, { color: theme.text }]} numberOfLines={1}>
                    {s.name.split(' ')[0]}
                  </Text>
                  <Text style={[styles.peopleSub, { color: theme.textSec }]} numberOfLines={1}>
                    {s.mutual > 0 ? `${s.mutual} общих` : 'новый'}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* ====== ТЕКСТОВЫЕ ТАБЫ ====== */}
      <View style={[styles.tabsWrap, { borderColor: theme.border }]}>
        {[
          { key: 'posts', label: 'Публикации' },
          { key: 'reels', label: 'Рилсы' },
          { key: 'saved', label: 'Сохранённое' },
        ].map((t) => {
          const active = tab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setTab(t.key)}
              activeOpacity={0.7}
              style={styles.tabItem}
            >
              <Text style={{
                color: active ? theme.text : theme.textSec,
                fontWeight: active ? '900' : '600',
                fontSize: 13,
                letterSpacing: 0.2,
              }}>
                {t.label}
              </Text>
              {active ? <View style={[styles.tabUnderline, { backgroundColor: theme.text }]} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ====== АСИММЕТРИЧНАЯ СЕТКА ====== */}
      {gridData.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyFrame, { borderColor: theme.border }]}>
            <Text style={[styles.emptyBig, { color: theme.text }]}>Здесь пока тихо</Text>
            <Text style={[styles.emptySmall, { color: theme.textSec }]}>
              {tab === 'posts'
                ? 'Первая публикация появится тут. Нажмите + внизу.'
                : tab === 'reels'
                ? 'Рилсы появятся тут. Нажмите + и выберите «Рилс».'
                : 'Сохраняйте посты закладкой, чтобы вернуться к ним.'}
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.mosaic}>
          {gridData.map((item, idx) => {
            const isReel = tab === 'reels';
            const isWide = idx === 0;
            const bg = isReel ? (item.bg || theme.accent) : (item.color || theme.primary);
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.88}
                onPress={() => setViewingItem(item)}
                style={[
                  styles.mosaicCard,
                  isWide ? styles.mosaicCardWide : styles.mosaicCardHalf,
                  { backgroundColor: bg },
                ]}
              >
                {item.mediaUri ? (
                  <Image source={{ uri: item.mediaUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                ) : null}
                <View style={styles.mosaicShade} />

                <View style={styles.mosaicTop}>
                  <Text style={styles.mosaicType}>
                    {isReel ? 'РИЛС' : (item.type || 'ПОСТ')}
                  </Text>
                  {isReel ? (
                    <View style={styles.mosaicPlay}>
                      <IconPlay size={11} color="#FFF" />
                    </View>
                  ) : null}
                </View>

                <View>
                  <Text style={[styles.mosaicTitle, isWide && { fontSize: 16, lineHeight: 20 }]} numberOfLines={isWide ? 3 : 2}>
                    {isReel ? (item.title || '') : (item.caption || '')}
                  </Text>
                  <View style={styles.mosaicMeta}>
                    <IconHeart size={10} color="rgba(255,255,255,0.9)" filled />
                    <Text style={styles.mosaicMetaText}>{item.likes || 0}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* ====== МОДАЛКА: СПИСКИ ====== */}
      <Modal visible={myListModal !== null} transparent animationType="slide" onRequestClose={() => setMyListModal(null)}>
        <View style={styles.modalBackdrop}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setMyListModal(null)} />
          <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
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
                  <View style={[styles.emptyFrame, { borderColor: theme.border }]}>
                    <Text style={[styles.emptyBig, { color: theme.text, fontSize: 18 }]}>Список скрыт</Text>
                    <Text style={[styles.emptySmall, { color: theme.textSec }]}>
                      Отключите «Скрыть подписки» в приватности, чтобы снова их видеть.
                    </Text>
                  </View>
                </View>
              ) : myListModal === 'suggested' ? (
                suggestedVisible.map((s) => {
                  const followed = subscribedAuthors.includes(s.handle);
                  return (
                    <View key={s.handle} style={[styles.row, { borderBottomColor: theme.border }]}>
                      <TouchableOpacity
                        onPress={() => { setMyListModal(null); setViewingUser(s.handle); }}
                        activeOpacity={0.7}
                        style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
                      >
                        <View style={[styles.rowAvatar, { backgroundColor: s.color }]}>
                          <Text style={styles.rowAvatarLetter}>{s.name[0]}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.rowName, { color: theme.text }]}>{s.name}</Text>
                          <Text style={[styles.rowHandle, { color: theme.textSec }]}>@{s.handle}</Text>
                        </View>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => onToggleSubscribe && onToggleSubscribe(s.handle)}
                        activeOpacity={0.8}
                        style={[styles.rowBtn, {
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
                    style={[styles.row, { borderBottomColor: theme.border }]}
                  >
                    <View style={[styles.rowAvatar, { backgroundColor: person.color }]}>
                      <Text style={styles.rowAvatarLetter}>{person.name[0]}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.rowName, { color: theme.text }]}>{person.name}</Text>
                      <Text style={[styles.rowHandle, { color: theme.textSec }]}>@{person.handle}</Text>
                    </View>
                    <IconChevronRight size={16} color={theme.textSec} />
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

            <View style={{ alignItems: 'center', marginBottom: 18 }}>
              <TouchableOpacity onPress={pickAvatar} activeOpacity={0.85}>
                <View style={[styles.editAvatarBox, { borderColor: theme.border }]}>
                  {userAvatar ? (
                    <Image source={{ uri: userAvatar }} style={styles.editAvatarImg} />
                  ) : (
                    <View style={[styles.editAvatarImg, styles.editAvatarFallback, { backgroundColor: theme.primary }]}>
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
              placeholder="Одна строка о себе..."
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
          <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border, height: '84%' }]}>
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
                      <Image source={{ uri: viewingItem.mediaUri }} style={{ width: '100%', height: 320 }} resizeMode="cover" />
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
    paddingHorizontal: 20, paddingTop: 50, paddingBottom: 8,
  },
  brand: { fontSize: 15, fontWeight: '900', letterSpacing: 2 },
  brandDot: { width: 5, height: 5, borderRadius: 3 },
  brandHandle: { fontSize: 12, fontWeight: '600', maxWidth: 130 },
  topIconBtn: {
    width: 36, height: 36, borderRadius: 18,
    justifyContent: 'center', alignItems: 'center',
  },

  heroRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, marginTop: 12,
  },
  avatarBox: { position: 'relative' },
  avatarSquare: { width: 92, height: 92, borderRadius: 24 },
  avatarSquareFallback: { justifyContent: 'center', alignItems: 'center' },
  avatarLetter: { color: '#FFF', fontSize: 32, fontWeight: '900' },
  avatarBadge: {
    position: 'absolute', bottom: -6, right: -6,
    width: 26, height: 26, borderRadius: 13,
    borderWidth: 2, justifyContent: 'center', alignItems: 'center',
  },

  nameBig: { fontSize: 24, fontWeight: '900', letterSpacing: -0.6, lineHeight: 28 },
  issue: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6 },
  issueLine: { width: 14, height: 1 },

  specRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  specItem: { alignItems: 'flex-start' },
  specNum: { fontSize: 16, fontWeight: '900', letterSpacing: -0.3 },
  specLabel: { fontSize: 10, fontWeight: '600', marginTop: 1 },
  specDivider: { width: 1, height: 24, marginHorizontal: 12, opacity: 0.7 },

  bioLead: {
    fontSize: 15, fontWeight: '500', lineHeight: 21,
    letterSpacing: -0.1,
  },
  privatePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'flex-start', marginTop: 10,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 10, borderWidth: 1,
  },

  actionsRow: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 20, marginTop: 18,
  },
  primaryAction: {
    flex: 1, paddingVertical: 13, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  primaryActionText: { color: '#FFF', fontWeight: '800', fontSize: 13.5 },
  squareAction: {
    width: 46, paddingVertical: 13, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },

  hr: { height: 1, marginTop: 22, marginHorizontal: 20, opacity: 0.8 },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, marginBottom: 12,
  },
  sectionTitle: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4 },

  peopleItem: { alignItems: 'center', width: 74 },
  peopleAvatarWrap: { position: 'relative' },
  peopleAvatar: {
    width: 62, height: 62, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
  },
  peopleAvatarLetter: { color: '#FFF', fontSize: 22, fontWeight: '900' },
  peopleFollowBtn: {
    position: 'absolute', bottom: -6, right: -6,
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center', alignItems: 'center',
  },
  peopleName: { fontSize: 12, fontWeight: '800', marginTop: 10 },
  peopleSub: { fontSize: 10, fontWeight: '500', marginTop: 1 },

  tabsWrap: {
    flexDirection: 'row', marginTop: 24, marginHorizontal: 20,
    borderBottomWidth: 1,
  },
  tabItem: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 13, position: 'relative',
  },
  tabUnderline: {
    position: 'absolute', bottom: -1, left: '18%', right: '18%',
    height: 2, borderRadius: 1,
  },

  mosaic: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between', paddingHorizontal: 14, marginTop: 14,
  },
  mosaicCard: {
    borderRadius: 18, padding: 12,
    justifyContent: 'space-between', marginBottom: 10, overflow: 'hidden',
  },
  mosaicCardWide: { width: '100%', height: 220 },
  mosaicCardHalf: { width: '48.5%', height: 170 },
  mosaicShade: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  mosaicTop: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 2,
  },
  mosaicType: {
    color: 'rgba(255,255,255,0.85)', fontSize: 9, fontWeight: '900', letterSpacing: 1,
  },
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

  emptyWrap: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 20 },
  emptyFrame: {
    width: '100%', borderRadius: 18, borderWidth: 1,
    paddingVertical: 30, paddingHorizontal: 24, alignItems: 'center',
  },
  emptyBig: { fontSize: 20, fontWeight: '900', letterSpacing: -0.3 },
  emptySmall: {
    fontSize: 13, textAlign: 'center', marginTop: 8,
    lineHeight: 18, paddingHorizontal: 12,
  },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  centerBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 20 },
  sheet: {
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 20, paddingBottom: 30, paddingTop: 12,
    height: '70%', borderWidth: 1, borderBottomWidth: 0,
  },
  sheetHandleWrap: { alignItems: 'center', paddingBottom: 14 },
  sheetHandle: { width: 40, height: 4, borderRadius: 2 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sheetTitle: { fontSize: 20, fontWeight: '900', letterSpacing: -0.3 },

  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 0.5 },
  rowAvatar: { width: 42, height: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  rowAvatarLetter: { color: '#FFF', fontWeight: '800', fontSize: 15 },
  rowName: { fontSize: 14, fontWeight: '700' },
  rowHandle: { fontSize: 12, marginTop: 1 },
  rowBtn: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1,
  },

  editCard: { borderRadius: 24, padding: 22, borderWidth: 1 },
  editHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  editTitle: { fontSize: 19, fontWeight: '900', letterSpacing: -0.3 },
  editAvatarBox: {
    width: 96, height: 96, borderRadius: 26,
    borderWidth: 1, padding: 3,
    justifyContent: 'center', alignItems: 'center',
  },
  editAvatarImg: { width: 86, height: 86, borderRadius: 22 },
  editAvatarFallback: { justifyContent: 'center', alignItems: 'center' },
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
