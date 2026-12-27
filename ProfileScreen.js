import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  StyleSheet, useWindowDimensions, Image, Animated, Easing,
} from 'react-native';
import SettingsModal from './SettingsModal';
import UserProfileModal from './UserProfileModal';
import {
  IconSettings, IconClose, IconChevronRight, IconImage, IconFilm, IconPlay,
  IconBookmark, IconHeart, IconComment, IconCheck, IconMore, IconEyeOff,
} from './Icons';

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

  // Анимация появления
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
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

  const totalLikes = [...myPosts, ...myReels].reduce((s, i) => s + (i.likes || 0), 0);
  const totalViews = myReels.reduce((s, r) => s + (parseInt(r.views) || 0), 0);
  const verified = subscribedAuthors.length > 0;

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
      contentContainerStyle={{ paddingBottom: 130 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ====== ОБЛОЖКА ====== */}
      <View style={styles.cover}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.primary }]} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.accent, opacity: 0.5 }]} />
        <View style={styles.coverGlow1} />
        <View style={styles.coverGlow2} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.18)' }]} />
        <View style={[styles.coverFade, { backgroundColor: theme.bg }]} />

        {/* Кнопки */}
        <View style={styles.coverTopBar}>
          <TouchableOpacity onPress={() => setEditModal(true)} style={styles.glassIconBtn} activeOpacity={0.75}>
            <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '800' }}>✎</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setSettingsOpen(true)} style={styles.glassIconBtn} activeOpacity={0.75}>
            <IconSettings size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* ====== АВАТАР + ИМЯ ====== */}
      <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }], alignItems: 'center', marginTop: -58 }}>
        <View style={styles.avatarOuter}>
          <View style={[styles.avatarRing, { borderColor: theme.bg }]}>
            <View style={[styles.avatarCore, { backgroundColor: theme.primary }]}>
              <Text style={styles.avatarLetter}>{(userName[0] || 'V').toUpperCase()}</Text>
            </View>
          </View>
          <View style={[styles.onlineDot, { backgroundColor: theme.success, borderColor: theme.bg }]} />
        </View>

        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>{userName}</Text>
          {verified ? (
            <View style={[styles.verifiedDot, { backgroundColor: theme.primary }]}>
              <IconCheck size={10} color="#FFF" />
            </View>
          ) : null}
        </View>

        <Text style={[styles.handle, { color: theme.primary }]}>{userHandle}</Text>

        {userBio ? (
          <Text style={[styles.bio, { color: theme.textSec }]} numberOfLines={3}>
            {userBio}
          </Text>
        ) : null}

        <View style={styles.pillsRow}>
          {isPrivateAccount ? (
            <View style={[styles.metaPill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <IconEyeOff size={11} color={theme.textSec} />
              <Text style={[styles.metaPillText, { color: theme.textSec }]}>Закрытый</Text>
            </View>
          ) : (
            <View style={[styles.metaPill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={[styles.metaDot, { backgroundColor: theme.success }]} />
              <Text style={[styles.metaPillText, { color: theme.textSec }]}>Открытый</Text>
            </View>
          )}
          {hideFollowingList ? (
            <View style={[styles.metaPill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <IconEyeOff size={11} color={theme.textSec} />
              <Text style={[styles.metaPillText, { color: theme.textSec }]}>Подписки скрыты</Text>
            </View>
          ) : null}
        </View>

        {/* Кнопки действий */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            onPress={() => setEditModal(true)}
            activeOpacity={0.8}
            style={[styles.actionPrimary, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.actionPrimaryText}>Редактировать профиль</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSettingsOpen(true)}
            activeOpacity={0.8}
            style={[styles.actionSecondary, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <IconSettings size={16} color={theme.text} />
          </TouchableOpacity>
        </View>
      </Animated.View>
      {/* ====== СТАТИСТИКА (стеклянные карточки) ====== */}
      <Animated.View style={{ opacity: fade, marginTop: 20, paddingHorizontal: 16 }}>
        <View style={[styles.statsBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.statCell}>
            <Text style={[styles.statNum, { color: theme.text }]}>{myPosts.length + myReels.length}</Text>
            <Text style={[styles.statCaption, { color: theme.textSec }]}>Постов</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <TouchableOpacity style={styles.statCell} onPress={() => setMyListModal('followers')} activeOpacity={0.7}>
            <Text style={[styles.statNum, { color: theme.text }]}>1 280</Text>
            <Text style={[styles.statCaption, { color: theme.textSec }]}>Подписчиков</Text>
          </TouchableOpacity>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <TouchableOpacity style={styles.statCell} onPress={() => setMyListModal('following')} activeOpacity={0.7}>
            <Text style={[styles.statNum, { color: theme.text }]}>
              {hideFollowingList ? '—' : subscribedAuthors.length}
            </Text>
            <Text style={[styles.statCaption, { color: theme.textSec }]}>Подписок</Text>
          </TouchableOpacity>
        </View>

        {/* Мини-метрики */}
        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <IconHeart size={14} color={theme.danger} filled />
            <Text style={[styles.metricValue, { color: theme.text }]}>{totalLikes}</Text>
            <Text style={[styles.metricCaption, { color: theme.textSec }]}>лайков</Text>
          </View>
          <View style={styles.metricItem}>
            <IconPlay size={14} color={theme.primary} />
            <Text style={[styles.metricValue, { color: theme.text }]}>{totalViews}</Text>
            <Text style={[styles.metricCaption, { color: theme.textSec }]}>просмотров</Text>
          </View>
          <View style={styles.metricItem}>
            <IconBookmark size={14} color={theme.accent} filled />
            <Text style={[styles.metricValue, { color: theme.text }]}>{savedPosts.length}</Text>
            <Text style={[styles.metricCaption, { color: theme.textSec }]}>сохранено</Text>
          </View>
        </View>
      </Animated.View>

      {/* ====== ВКЛАДКИ ====== */}
      <View style={[styles.tabs, { borderColor: theme.border }]}>
        {[
          { key: 'posts', label: 'Посты', Icon: IconImage },
          { key: 'reels', label: 'Рилсы', Icon: IconFilm },
          { key: 'saved', label: 'Избранное', Icon: IconBookmark },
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
              <Icon size={16} color={active ? theme.primary : theme.textSec} />
              <Text style={{
                color: active ? theme.primary : theme.textSec,
                fontWeight: '700', fontSize: 13, marginLeft: 6,
              }}>
                {t.label}
              </Text>
              {active ? <View style={[styles.tabLine, { backgroundColor: theme.primary }]} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ====== СЕТКА ====== */}
      {gridData.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyCircle, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {tab === 'posts' ? (
              <IconImage size={30} color={theme.textSec} />
            ) : tab === 'reels' ? (
              <IconFilm size={30} color={theme.textSec} />
            ) : (
              <IconBookmark size={30} color={theme.textSec} />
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
              : 'Сохраняйте посты значком закладки, чтобы вернуться к ним позже'}
          </Text>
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
                <View style={styles.gridShade} />
                <View style={styles.gridHeader}>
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

                <Text style={styles.gridTitle} numberOfLines={3}>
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

      {/* ====== МОДАЛКА: ПОДПИСЧИКИ / ПОДПИСКИ ====== */}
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
                  <View style={[styles.emptyCircle, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <IconEyeOff size={26} color={theme.textSec} />
                  </View>
                  <Text style={[styles.emptyTitle, { color: theme.text, fontSize: 15 }]}>Список скрыт</Text>
                  <Text style={[styles.emptySubtitle, { color: theme.textSec }]}>
                    Отключите «Скрыть подписки» в приватности, чтобы снова их видеть
                  </Text>
                </View>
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
                    <Text style={styles.viewAvatarLetter}>{(userName[0] || 'V').toUpperCase()}</Text>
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
  /* Обложка */
  cover: { height: 200, overflow: 'hidden' },
  coverGlow1: {
    position: 'absolute', top: -80, right: -60,
    width: 240, height: 240, borderRadius: 120,
    backgroundColor: '#FFF', opacity: 0.10,
  },
  coverGlow2: {
    position: 'absolute', bottom: -100, left: -50,
    width: 300, height: 300, borderRadius: 150,
    backgroundColor: '#FFF', opacity: 0.07,
  },
  coverFade: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: 90, opacity: 0.85,
  },
  coverTopBar: {
    position: 'absolute', top: 16, left: 16, right: 16,
    flexDirection: 'row', justifyContent: 'space-between',
  },
  glassIconBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.32)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
  },

  /* Аватар */
  avatarOuter: { position: 'relative' },
  avatarRing: {
    width: 116, height: 116, borderRadius: 58,
    borderWidth: 4,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 12,
  },
  avatarCore: {
    width: 104, height: 104, borderRadius: 52,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarLetter: { color: '#FFF', fontSize: 40, fontWeight: '900', letterSpacing: -1 },
  onlineDot: {
    position: 'absolute', bottom: 8, right: 8,
    width: 18, height: 18, borderRadius: 9, borderWidth: 3,
  },

  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  name: { fontSize: 25, fontWeight: '900', letterSpacing: -0.6 },
  verifiedDot: {
    width: 20, height: 20, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },
  handle: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  bio: { fontSize: 13, textAlign: 'center', marginTop: 8, paddingHorizontal: 36, lineHeight: 19 },

  pillsRow: { flexDirection: 'row', gap: 6, marginTop: 10, flexWrap: 'wrap', justifyContent: 'center' },
  metaPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1,
  },
  metaPillText: { fontSize: 11, fontWeight: '700' },
  metaDot: { width: 6, height: 6, borderRadius: 3 },

  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 16, paddingHorizontal: 16 },
  actionPrimary: {
    flex: 1, paddingVertical: 13, borderRadius: 14, alignItems: 'center',
  },
  actionPrimaryText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
  actionSecondary: {
    width: 46, paddingVertical: 13, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1,
  },

  /* Статистика */
  statsBar: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 18, borderWidth: 1, paddingVertical: 14,
  },
  statCell: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
  statCaption: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  statDivider: { width: 1, height: 30, opacity: 0.6 },

  metricsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginTop: 12, paddingVertical: 10,
  },
  metricItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metricValue: { fontSize: 13, fontWeight: '800' },
  metricCaption: { fontSize: 11, fontWeight: '600' },

  /* Вкладки */
  tabs: { flexDirection: 'row', marginTop: 22, marginHorizontal: 16, borderBottomWidth: 1 },
  tabBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, position: 'relative' },
  tabLine: { position: 'absolute', bottom: -1, left: '22%', right: '22%', height: 3, borderRadius: 2 },

  /* Сетка */
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 12, marginTop: 16 },
  gridCard: {
    width: '48.5%', height: 190, borderRadius: 18, padding: 12,
    justifyContent: 'space-between', marginBottom: 12, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  gridShade: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  gridHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 },
  gridBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.35)', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
  },
  gridBadgeText: { color: '#FFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  gridPlayBadge: {
    width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
  },
  gridTitle: { color: '#FFF', fontSize: 13, fontWeight: '700', lineHeight: 17, zIndex: 2 },
  gridFooter: { flexDirection: 'row', alignItems: 'center', gap: 4, zIndex: 2 },
  gridFooterText: { color: 'rgba(255,255,255,0.95)', fontSize: 11, fontWeight: '800' },

  /* Пустые состояния */
  emptyWrap: { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 20 },
  emptyCircle: {
    width: 76, height: 76, borderRadius: 38, borderWidth: 1,
    justifyContent: 'center', alignItems: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', marginTop: 14 },
  emptySubtitle: { fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 18, paddingHorizontal: 30 },

  /* Модалки */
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
  viewAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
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
