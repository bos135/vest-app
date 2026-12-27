import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  StyleSheet, useWindowDimensions, Image,
} from 'react-native';
import SettingsModal from './SettingsModal';
import UserProfileModal from './UserProfileModal';
import {
  IconSettings, IconClose, IconChevronRight, IconImage, IconFilm, IconPlay, IconBookmark,
  IconHeart, IconComment, IconSend, IconCheck, IconMore,
} from './Icons';

const MY_FOLLOWERS = [
  { handle: 'anna_ton', name: 'Анна TON', color: '#DB2777' },
  { handle: 'alex_design', name: 'Алексей Дизайнер', color: '#059669' },
  { handle: 'maria_style', name: 'Мария Мода', color: '#D97706' },
];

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

  const followingPeople = subscribedAuthors.map((handle, idx) => ({
    handle,
    name: handle.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase()),
    color: ['#7C3AED', '#DB2777', '#059669', '#D97706', '#2563EB', '#DC2626'][idx % 6],
  }));

  const myPosts = posts.filter((p) => String(p.author || '').replace('@', '') === 'vest_creator');
  const myReels = reels.filter((r) => String(r.author || '').replace('@', '') === 'vest_creator');
  const savedItems = posts.filter((p) => savedPosts.includes(p.id));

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
  const totalLikes = [...myPosts, ...myReels].reduce((sum, it) => sum + (it.likes || 0), 0);
  const totalViews = myReels.reduce((sum, r) => sum + (parseInt(r.views) || 0), 0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
      {/* Обложка */}
      <View style={{ height: 190, overflow: 'hidden' }}>
        <View style={{ flex: 1, backgroundColor: theme.primary }} />
        <View style={{
          position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
          backgroundColor: theme.accent, opacity: 0.55,
        }} />
        <View style={{
          position: 'absolute', top: -60, right: -60,
          width: 220, height: 220, borderRadius: 110,
          backgroundColor: '#FFF', opacity: 0.08,
        }} />
        <View style={{
          position: 'absolute', bottom: -80, left: -40,
          width: 260, height: 260, borderRadius: 130,
          backgroundColor: '#FFF', opacity: 0.06,
        }} />
        <View style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, height: 90,
          backgroundColor: theme.bg, opacity: 0.75,
        }} />

        <TouchableOpacity
          onPress={() => setEditModal(true)}
          style={styles.glassBtn}
          hitSlop={10}
          activeOpacity={0.8}
        >
          <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '800' }}>✎</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setSettingsOpen(true)}
          style={[styles.glassBtn, { left: undefined, right: 16 }]}
          hitSlop={10}
          activeOpacity={0.8}
        >
          <IconSettings size={18} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Аватар + имя */}
      <View style={{ alignItems: 'center', marginTop: -62 }}>
        <View style={styles.avatarRing}>
          <View style={[styles.avatarMiddle, { backgroundColor: theme.accent }]}>
            <View style={[styles.avatarInner, { backgroundColor: theme.primary }]}>
              <Text style={styles.avatarText}>{(userName[0] || 'V').toUpperCase()}</Text>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 }}>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>{userName}</Text>
          {subscribedAuthors.length > 0 ? (
            <View style={[styles.verifiedBadge, { backgroundColor: theme.primary }]}>
              <IconCheck size={11} color="#FFF" />
            </View>
          ) : null}
        </View>

        <Text style={[styles.handle, { color: theme.primary }]}>{userHandle}</Text>

        {userBio ? (
          <Text style={[styles.bio, { color: theme.textSec }]}>{userBio}</Text>
        ) : null}

        {isPrivateAccount ? (
          <View style={[styles.privatePill, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: theme.textSec }} />
            <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '700' }}>Закрытый профиль</Text>
          </View>
        ) : null}
      </View>

      {/* Статистика */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.statNum, { color: theme.text }]}>{myPosts.length + myReels.length}</Text>
          <Text style={[styles.statLabel, { color: theme.textSec }]}>Постов</Text>
        </View>
        <TouchableOpacity
          style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => setMyListModal('followers')}
          activeOpacity={0.75}
        >
          <Text style={[styles.statNum, { color: theme.text }]}>1 280</Text>
          <Text style={[styles.statLabel, { color: theme.textSec }]}>Подписчиков</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => setMyListModal('following')}
          activeOpacity={0.75}
        >
          <Text style={[styles.statNum, { color: theme.text }]}>
            {hideFollowingList ? '—' : subscribedAuthors.length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.textSec }]}>Подписок</Text>
        </TouchableOpacity>
      </View>

      {/* Доп. статистика */}
      <View style={styles.extraStats}>
        <View style={styles.extraStatItem}>
          <IconHeart size={16} color={theme.danger} filled />
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 13 }}>{totalLikes}</Text>
          <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '600' }}>лайков</Text>
        </View>
        <View style={[styles.extraStatDivider, { backgroundColor: theme.border }]} />
        <View style={styles.extraStatItem}>
          <IconPlay size={16} color={theme.primary} />
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 13 }}>{totalViews}</Text>
          <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '600' }}>просмотров</Text>
        </View>
        <View style={[styles.extraStatDivider, { backgroundColor: theme.border }]} />
        <View style={styles.extraStatItem}>
          <IconBookmark size={16} color={theme.accent} filled />
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 13 }}>{savedPosts.length}</Text>
          <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '600' }}>сохранено</Text>
        </View>
      </View>
      {/* Вкладки */}
      <View style={[styles.tabsRow, { borderColor: theme.border }]}>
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
              style={styles.tabItem}
              activeOpacity={0.75}
            >
              <Icon size={17} color={active ? theme.primary : theme.textSec} />
              <Text style={{
                color: active ? theme.primary : theme.textSec,
                fontWeight: '800', fontSize: 13, marginLeft: 6,
              }}>
                {t.label}
              </Text>
              {active ? <View style={[styles.tabIndicator, { backgroundColor: theme.primary }]} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Сетка */}
      {gridData.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.card }]}>
            {tab === 'posts' ? (
              <IconImage size={30} color={theme.textSec} />
            ) : tab === 'reels' ? (
              <IconFilm size={30} color={theme.textSec} />
            ) : (
              <IconBookmark size={30} color={theme.textSec} />
            )}
          </View>
          <Text style={{ color: theme.text, fontSize: 15, fontWeight: '800', marginTop: 14 }}>
            {tab === 'posts'
              ? 'Пока нет постов'
              : tab === 'reels'
              ? 'Пока нет рилсов'
              : 'Пока ничего не сохранено'}
          </Text>
          <Text style={{ color: theme.textSec, fontSize: 13, textAlign: 'center', marginTop: 6, paddingHorizontal: 40, lineHeight: 18 }}>
            {tab === 'posts'
              ? 'Нажмите + внизу, чтобы создать первую публикацию'
              : tab === 'reels'
              ? 'Нажмите + и выберите «Рилс», чтобы загрузить видео'
              : 'Сохраняйте посты значком закладки, чтобы вернуться к ним позже'}
          </Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {gridData.map((item, idx) => {
            const isReel = tab === 'reels';
            const bg = isReel ? (item.bg || theme.accent) : (item.color || theme.primary);
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.85}
                onPress={() => setViewingItem(item)}
                style={[styles.gridCard, { backgroundColor: bg }]}
              >
                <View style={styles.gridOverlay} />
                <View style={styles.gridTopRow}>
                  <View style={styles.gridTypePill}>
                    {isReel ? <IconFilm size={10} color="#FFF" /> : <IconImage size={10} color="#FFF" />}
                    <Text style={styles.gridTypeText}>{isReel ? 'РИЛС' : (item.type || 'ПОСТ')}</Text>
                  </View>
                  {isReel ? (
                    <View style={styles.gridPlay}>
                      <IconPlay size={12} color="#FFF" />
                    </View>
                  ) : null}
                </View>
                <Text style={styles.gridText} numberOfLines={3}>
                  {isReel ? (item.title || '') : (item.caption || '')}
                </Text>
                <View style={styles.gridFooter}>
                  <IconHeart size={11} color="rgba(255,255,255,0.9)" filled />
                  <Text style={styles.gridFooterText}>{item.likes || 0}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Модалка подписчики/подписки */}
      <Modal visible={myListModal !== null} transparent animationType="slide" onRequestClose={() => setMyListModal(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setMyListModal(null)} />
          <View style={{
            backgroundColor: theme.surface,
            borderTopLeftRadius: 28, borderTopRightRadius: 28,
            paddingHorizontal: 20, paddingBottom: 30, paddingTop: 12,
            height: '70%',
          }}>
            <View style={{ alignItems: 'center', paddingBottom: 14 }}>
              <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: theme.muted }} />
            </View>

            <View style={styles.rowBetween}>
              <Text style={{ color: theme.text, fontWeight: '900', fontSize: 20, letterSpacing: -0.3 }}>
                {myListModal === 'followers'
                  ? 'Подписчики'
                  : hideFollowingList
                  ? 'Подписки (скрыты)'
                  : `Подписки (${subscribedAuthors.length})`}
              </Text>
              <TouchableOpacity onPress={() => setMyListModal(null)} hitSlop={10}>
                <IconClose size={22} color={theme.textSec} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ marginTop: 12 }} showsVerticalScrollIndicator={false}>
              {myListModal === 'following' && hideFollowingList ? (
                <View style={styles.emptyState}>
                  <View style={[styles.emptyIcon, { backgroundColor: theme.card }]}>
                    <IconEyeOff size={26} color={theme.textSec} />
                  </View>
                  <Text style={{ color: theme.textSec, textAlign: 'center', marginTop: 12, fontSize: 14, fontWeight: '600' }}>
                    Вы скрыли список подписок
                  </Text>
                  <Text style={{ color: theme.textSec, textAlign: 'center', marginTop: 4, fontSize: 12, paddingHorizontal: 30 }}>
                    Отключите «Скрыть подписки» в настройках приватности, чтобы снова их видеть
                  </Text>
                </View>
              ) : (
                (myListModal === 'followers' ? MY_FOLLOWERS : followingPeople).map((person) => (
                  <TouchableOpacity
                    key={person.handle}
                    style={[styles.personRow, { borderBottomColor: theme.border }]}
                    onPress={() => { setMyListModal(null); setViewingUser(person.handle); }}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.smallAvatar, { backgroundColor: person.color }]}>
                      <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{person.name[0]}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>{person.name}</Text>
                      <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 1 }}>{'@' + person.handle}</Text>
                    </View>
                    <IconChevronRight size={18} color={theme.textSec} />
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Редактирование профиля */}
      <Modal visible={editModal} transparent animationType="fade" onRequestClose={() => setEditModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 20 }}>
          <View style={{
            backgroundColor: theme.surface, padding: 22, borderRadius: 24,
            borderWidth: 1, borderColor: theme.border,
            shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 16,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <Text style={{ color: theme.text, fontSize: 19, fontWeight: '900', letterSpacing: -0.3 }}>
                Редактировать профиль
              </Text>
              <TouchableOpacity onPress={() => setEditModal(false)} hitSlop={10}>
                <IconClose size={20} color={theme.textSec} />
              </TouchableOpacity>
            </View>

            <Text style={styles.editLabel}>ИМЯ</Text>
            <TextInput
              value={userName}
              onChangeText={setUserName}
              placeholder="Имя"
              placeholderTextColor={theme.textSec}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />

            <Text style={styles.editLabel}>ЮЗЕРНЕЙМ</Text>
            <View style={[styles.inputWrap, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={{ color: theme.textSec, fontSize: 15, marginRight: 2 }}>@</Text>
              <TextInput
                value={userHandle.replace('@', '')}
                onChangeText={(v) => setUserHandle('@' + v.replace(/^@/, '').toLowerCase())}
                placeholder="username"
                placeholderTextColor={theme.textSec}
                autoCapitalize="none"
                style={[styles.inputInner, { color: theme.text }]}
              />
            </View>

            <Text style={styles.editLabel}>О СЕБЕ</Text>
            <TextInput
              value={userBio}
              onChangeText={setUserBio}
              placeholder="Расскажите о себе..."
              placeholderTextColor={theme.textSec}
              multiline
              maxLength={150}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border, minHeight: 78, textAlignVertical: 'top' }]}
            />
            <Text style={{ color: theme.textSec, fontSize: 11, textAlign: 'right', marginBottom: 14 }}>
              {userBio.length}/150
            </Text>

            <TouchableOpacity
              style={[styles.gradientBtn, { backgroundColor: theme.primary }]}
              onPress={() => setEditModal(false)}
              activeOpacity={0.85}
            >
              <IconCheck size={16} color="#FFF" />
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15, marginLeft: 8 }}>Сохранить</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {/* Просмотр своей карточки */}
      <Modal visible={viewingItem !== null} transparent animationType="slide" onRequestClose={() => setViewingItem(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setViewingItem(null)} />
          <View style={{
            backgroundColor: theme.surface,
            borderTopLeftRadius: 28, borderTopRightRadius: 28,
            paddingHorizontal: 20, paddingBottom: 30, paddingTop: 12,
            maxHeight: '88%',
          }}>
            <View style={{ alignItems: 'center', paddingBottom: 14 }}>
              <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: theme.muted }} />
            </View>

            {viewingItem ? (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <View style={{
                    width: 40, height: 40, borderRadius: 20,
                    backgroundColor: theme.primary, justifyContent: 'center', alignItems: 'center',
                  }}>
                    <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 15 }}>
                      {(userName[0] || 'V').toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.text, fontWeight: '800', fontSize: 15 }}>
                      {userName}
                    </Text>
                    <Text style={{ color: theme.textSec, fontSize: 12 }}>
                      {tab === 'reels' ? 'Рилс' : (viewingItem.type || 'Пост')} • {viewingItem.likes || 0} ❤️
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setViewingItem(null)} hitSlop={10}>
                    <IconClose size={20} color={theme.textSec} />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  <View style={{ borderRadius: 18, backgroundColor: theme.card, overflow: 'hidden', marginBottom: 16 }}>
                    {viewingItem.mediaUri ? (
                      <Image
                        source={{ uri: viewingItem.mediaUri }}
                        style={{ width: '100%', height: 280 }}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={{
                        height: 280, justifyContent: 'center', alignItems: 'center',
                        backgroundColor: tab === 'reels'
                          ? (viewingItem.bg || theme.accent)
                          : (viewingItem.color || theme.primary),
                      }}>
                        <Text style={{ color: '#FFF', fontSize: 18, fontWeight: '900', letterSpacing: 1 }}>
                          {tab === 'reels' ? 'РИЛС' : (viewingItem.type || 'ПОСТ')}
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text style={{ color: theme.text, fontSize: 15, lineHeight: 22, fontWeight: '500' }}>
                    {tab === 'reels' ? viewingItem.title : viewingItem.caption}
                  </Text>

                  <View style={{
                    flexDirection: 'row', gap: 16, marginTop: 16,
                    paddingTop: 14, borderTopWidth: 0.5, borderTopColor: theme.border,
                  }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <IconHeart size={16} color={theme.danger} filled />
                      <Text style={{ color: theme.text, fontSize: 14, fontWeight: '700' }}>
                        {viewingItem.likes || 0}
                      </Text>
                    </View>
                    {tab === 'reels' ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <IconPlay size={16} color={theme.primary} />
                        <Text style={{ color: theme.text, fontSize: 14, fontWeight: '700' }}>
                          {viewingItem.views || '0'}
                        </Text>
                      </View>
                    ) : null}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
                      <IconComment size={16} color={theme.textSec} />
                      <Text style={{ color: theme.textSec, fontSize: 13, fontWeight: '600' }}>0</Text>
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
  glassBtn: {
    position: 'absolute', top: 16, left: 16,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  avatarRing: {
    width: 116, height: 116, borderRadius: 58,
    padding: 4,
    backgroundColor: 'rgba(108,92,231,0.2)',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#6C5CE7', shadowOpacity: 0.6, shadowRadius: 20, shadowOffset: { width: 0, height: 6 }, elevation: 12,
  },
  avatarMiddle: {
    width: 104, height: 104, borderRadius: 52,
    padding: 3,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarInner: {
    width: 96, height: 96, borderRadius: 48,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: '#0A0A0A',
  },
  avatarText: { color: '#FFF', fontSize: 38, fontWeight: '900' },
  name: { fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
  verifiedBadge: {
    width: 20, height: 20, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
    marginTop: 2,
  },
  handle: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  bio: { fontSize: 13, textAlign: 'center', marginTop: 8, paddingHorizontal: 36, lineHeight: 19 },
  privatePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 10, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 12, borderWidth: 1,
  },
  statsRow: {
    flexDirection: 'row', gap: 10,
    marginTop: 22, marginHorizontal: 16,
  },
  statCard: {
    flex: 1, alignItems: 'center', paddingVertical: 14,
    borderRadius: 16, borderWidth: 1,
  },
  statNum: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
  statLabel: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  extraStats: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    marginTop: 12, marginHorizontal: 16, paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(108,92,231,0.06)',
    borderWidth: 1, borderColor: 'rgba(108,92,231,0.15)',
  },
  extraStatItem: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, justifyContent: 'center' },
  extraStatDivider: { width: 1, height: 18, opacity: 0.6 },
  tabsRow: {
    flexDirection: 'row', marginTop: 22, marginHorizontal: 16,
    borderBottomWidth: 1,
  },
  tabItem: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', paddingVertical: 14,
    position: 'relative',
  },
  tabIndicator: {
    position: 'absolute', bottom: -1, left: '20%', right: '20%',
    height: 3, borderRadius: 2,
  },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between', paddingHorizontal: 12, marginTop: 16,
  },
  gridCard: {
    width: '48.5%', height: 190, borderRadius: 18, padding: 12,
    justifyContent: 'space-between', marginBottom: 12, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  gridOverlay: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  gridTopRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 2,
  },
  gridTypePill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
  },
  gridTypeText: { color: '#FFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  gridPlay: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
  },
  gridText: {
    color: '#FFF', fontSize: 13, fontWeight: '700', lineHeight: 17,
    zIndex: 2, textShadowColor: 'rgba(0,0,0,0.3)', textShadowRadius: 4,
  },
  gridFooter: {
    flexDirection: 'row', alignItems: 'center', gap: 4, zIndex: 2,
  },
  gridFooterText: { color: 'rgba(255,255,255,0.95)', fontSize: 11, fontWeight: '800' },
  emptyState: { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 20 },
  emptyIcon: {
    width: 72, height: 72, borderRadius: 36,
    justifyContent: 'center', alignItems: 'center',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  personRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 0.5 },
  smallAvatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  editLabel: {
    color: '#8E8E93', fontSize: 11, fontWeight: '700',
    letterSpacing: 1.2, marginBottom: 6,
  },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12, fontSize: 15 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, marginBottom: 12,
  },
  inputInner: { flex: 1, paddingVertical: 12, fontSize: 15 },
  gradientBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 15, borderRadius: 14, marginTop: 6,
  },
});
