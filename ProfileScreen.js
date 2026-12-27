import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  StyleSheet, useWindowDimensions, Image,
} from 'react-native';
import SettingsModal from './SettingsModal';
import UserProfileModal from './UserProfileModal';
import {
  IconSettings, IconClose, IconChevronRight, IconImage, IconFilm, IconPlay, IconBookmark,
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
  const savedItems = [...posts, ...reels]
    .filter((it) => savedPosts.includes(it.id))
    .map((it) => ({
      ...it,
      _isReel: reels.some((r) => r.id === it.id),
    }));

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
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ paddingBottom: 110 }}>
      {/* Обложка */}
      <View style={{ height: 150 }}>
        <View style={{ flex: 1, backgroundColor: theme.primary }} />
        <View style={{
          position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
          backgroundColor: theme.accent, opacity: 0.4,
        }} />
        <View style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, height: 70,
          backgroundColor: theme.bg, opacity: 0.6,
        }} />

        <TouchableOpacity
          onPress={() => setEditModal(true)}
          style={styles.editBtn}
          hitSlop={10}
        >
          <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '800' }}>✎</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setSettingsOpen(true)}
          style={styles.settingsBtn}
          hitSlop={10}
        >
          <IconSettings size={18} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Аватар + имя */}
      <View style={{ alignItems: 'center', marginTop: -50 }}>
        <View style={[styles.avatarRing, { borderColor: theme.bg }]}>
          <View style={[styles.avatarInner, { backgroundColor: theme.primary }]}>
            <Text style={styles.avatarText}>{(userName[0] || 'V').toUpperCase()}</Text>
          </View>
        </View>

        <Text style={[styles.name, { color: theme.text }]}>{userName}</Text>
        <Text style={[styles.handle, { color: theme.textSec }]}>{userHandle}</Text>
        <Text style={[styles.bio, { color: theme.textSec }]}>{userBio}</Text>
      </View>

      {/* Статистика */}
      <View style={[styles.statsRow, { borderColor: theme.border }]}>
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: theme.text }]}>{myPosts.length + myReels.length}</Text>
          <Text style={{ color: theme.textSec, fontSize: 12 }}>Постов</Text>
        </View>
        <TouchableOpacity style={styles.statItem} onPress={() => setMyListModal('followers')}>
          <Text style={[styles.statNum, { color: theme.text }]}>1 280</Text>
          <Text style={{ color: theme.textSec, fontSize: 12 }}>Подписчиков</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.statItem} onPress={() => setMyListModal('following')}>
          <Text style={[styles.statNum, { color: theme.text }]}>
            {hideFollowingList ? '—' : subscribedAuthors.length}
          </Text>
          <Text style={{ color: theme.textSec, fontSize: 12 }}>Подписок</Text>
        </TouchableOpacity>
      </View>
      {/* Вкладки */}
      <View style={[styles.tabsRow, { borderColor: theme.border }]}>
        <TouchableOpacity onPress={() => setTab('posts')} style={styles.tabItem}>
          <IconImage size={18} color={tab === 'posts' ? theme.primary : theme.textSec} />
          <Text style={{
            color: tab === 'posts' ? theme.primary : theme.textSec,
            fontWeight: '800', fontSize: 13, marginLeft: 6,
          }}>
            Посты
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setTab('reels')} style={styles.tabItem}>
          <IconFilm size={18} color={tab === 'reels' ? theme.primary : theme.textSec} />
          <Text style={{
            color: tab === 'reels' ? theme.primary : theme.textSec,
            fontWeight: '800', fontSize: 13, marginLeft: 6,
          }}>
            Рилсы
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setTab('saved')} style={styles.tabItem}>
          <IconBookmark size={18} color={tab === 'saved' ? theme.primary : theme.textSec} />
          <Text style={{
            color: tab === 'saved' ? theme.primary : theme.textSec,
            fontWeight: '800', fontSize: 13, marginLeft: 6,
          }}>
            Избранное
          </Text>
        </TouchableOpacity>
      </View>

      {/* Сетка */}
      {gridData.length === 0 ? (
        <View style={{ alignItems: 'center', paddingVertical: 40 }}>
          <Text style={{ color: theme.textSec, fontSize: 14, textAlign: 'center' }}>
            {tab === 'posts'
              ? 'Пока нет постов'
              : tab === 'reels'
              ? 'Пока нет рилсов'
              : 'Пока ничего не сохранено'}
          </Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {gridData.map((item) => {
            const isReel = tab === 'reels' || item._isReel;
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.85}
                onPress={() => setViewingItem(item)}
                style={[
                  styles.gridCard,
                  {
                    backgroundColor: isReel ? (item.bg || theme.accent) : (item.color || theme.primary),
                  },
                ]}
              >
                <Text style={styles.gridType}>
                  {isReel ? 'РИЛС' : (item.type || 'ПОСТ')}
                </Text>
                <Text style={styles.gridText} numberOfLines={3}>
                  {isReel ? (item.title || '') : (item.caption || '')}
                </Text>
                {isReel ? (
                  <View style={styles.gridPlay}>
                    <IconPlay size={16} color="#FFF" />
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Модалка подписчики/подписки */}
      <Modal visible={myListModal !== null} transparent animationType="slide" onRequestClose={() => setMyListModal(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setMyListModal(null)} />
          <View style={{ backgroundColor: theme.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, height: '65%' }}>
            <View style={styles.rowBetween}>
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17 }}>
                {myListModal === 'followers' ? 'Подписчики' : hideFollowingList ? 'Подписки (скрыты)' : `Подписки (${subscribedAuthors.length})`}
              </Text>
              <TouchableOpacity onPress={() => setMyListModal(null)}>
                <IconClose size={22} color={theme.textSec} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ marginTop: 12 }}>
              {myListModal === 'following' && hideFollowingList ? (
                <Text style={{ color: theme.textSec, textAlign: 'center', marginTop: 30, fontSize: 13 }}>
                  Вы скрыли список подписок
                </Text>
              ) : (
                (myListModal === 'followers' ? MY_FOLLOWERS : followingPeople).map((person) => (
                  <TouchableOpacity
                    key={person.handle}
                    style={[styles.personRow, { borderBottomColor: theme.border }]}
                    onPress={() => { setMyListModal(null); setViewingUser(person.handle); }}
                  >
                    <View style={[styles.smallAvatar, { backgroundColor: person.color }]}>
                      <Text style={{ color: '#FFF', fontWeight: '800' }}>{person.name[0]}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '700' }}>{person.name}</Text>
                      <Text style={{ color: theme.textSec, fontSize: 12 }}>{'@' + person.handle}</Text>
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
      <Modal visible={editModal} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: theme.surface, padding: 20, borderRadius: 20 }}>
            <Text style={{ color: theme.text, fontSize: 17, fontWeight: '800', marginBottom: 14 }}>Редактировать профиль</Text>

            <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 4 }}>
              ИМЯ
            </Text>
            <TextInput
              value={userName}
              onChangeText={setUserName}
              placeholder="Имя"
              placeholderTextColor={theme.textSec}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />

            <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 4 }}>
              ЮЗЕРНЕЙМ
            </Text>
            <TextInput
              value={userHandle}
              onChangeText={setUserHandle}
              placeholder="@username"
              placeholderTextColor={theme.textSec}
              autoCapitalize="none"
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />

            <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 4 }}>
              О СЕБЕ
            </Text>
            <TextInput
              value={userBio}
              onChangeText={setUserBio}
              placeholder="О себе"
              placeholderTextColor={theme.textSec}
              multiline
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border, minHeight: 70, textAlignVertical: 'top' }]}
            />

            <TouchableOpacity style={[styles.gradientBtn, { backgroundColor: theme.primary }]} onPress={() => setEditModal(false)}>
              <Text style={{ color: '#FFF', fontWeight: '800' }}>Сохранить</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Просмотр своей карточки */}
      <Modal visible={viewingItem !== null} transparent animationType="slide" onRequestClose={() => setViewingItem(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setViewingItem(null)} />
          <View style={{
            backgroundColor: theme.surface,
            borderTopLeftRadius: 24, borderTopRightRadius: 24,
            paddingHorizontal: 20, paddingBottom: 30, paddingTop: 12,
            maxHeight: '85%',
          }}>
            <View style={{ alignItems: 'center', paddingBottom: 14 }}>
              <View style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: theme.muted }} />
            </View>

            {viewingItem ? (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <View style={{
                    width: 38, height: 38, borderRadius: 19,
                    backgroundColor: theme.primary, justifyContent: 'center', alignItems: 'center',
                  }}>
                    <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 }}>
                      {(userName[0] || 'V').toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.text, fontWeight: '800', fontSize: 15 }}>
                      {userName}
                    </Text>
                    <Text style={{ color: theme.textSec, fontSize: 12 }}>
                      {(tab === 'reels' || viewingItem._isReel) ? 'Рилс' : (viewingItem.type || 'Пост')}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setViewingItem(null)} hitSlop={10}>
                    <IconClose size={20} color={theme.textSec} />
                  </TouchableOpacity>
                </View>

                <ScrollView>
                  <View style={{ borderRadius: 16, backgroundColor: theme.card, overflow: 'hidden', marginBottom: 14 }}>
                    {viewingItem.mediaUri ? (
                      <Image
                        source={{ uri: viewingItem.mediaUri }}
                        style={{ width: '100%', height: 220 }}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={{
                        height: 220, justifyContent: 'center', alignItems: 'center',
                        backgroundColor: (tab === 'reels' || viewingItem._isReel)
                          ? (viewingItem.bg || theme.accent)
                          : (viewingItem.color || theme.primary),
                      }}>
                        <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '800' }}>
                          {(tab === 'reels' || viewingItem._isReel) ? 'РИЛС' : (viewingItem.type || 'ПОСТ')}
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text style={{ color: theme.text, fontSize: 15, lineHeight: 22 }}>
                    {(tab === 'reels' || viewingItem._isReel) ? viewingItem.title : viewingItem.caption}
                  </Text>

                  <View style={{
                    flexDirection: 'row', gap: 16, marginTop: 14,
                    paddingTop: 12, borderTopWidth: 0.5, borderTopColor: theme.border,
                  }}>
                    <Text style={{ color: theme.textSec, fontSize: 13, fontWeight: '600' }}>
                      ❤️ {viewingItem.likes || 0}
                    </Text>
                    {(tab === 'reels' || viewingItem._isReel) ? (
                      <Text style={{ color: theme.textSec, fontSize: 13, fontWeight: '600' }}>
                        👁 {viewingItem.views || '0'}
                      </Text>
                    ) : null}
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
  editBtn: {
    position: 'absolute', top: 16, left: 16,
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  settingsBtn: {
    position: 'absolute', top: 16, right: 16,
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarRing: {
    width: 104, height: 104, borderRadius: 52, borderWidth: 5,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarInner: {
    width: 90, height: 90, borderRadius: 45,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#FFF', fontSize: 36, fontWeight: '900' },
  name: { fontSize: 23, fontWeight: '900', marginTop: 12 },
  handle: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  bio: { fontSize: 13, textAlign: 'center', marginTop: 6, paddingHorizontal: 30, lineHeight: 18 },
  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginTop: 18, marginHorizontal: 20, paddingVertical: 16,
    borderTopWidth: 0.5, borderBottomWidth: 0.5,
  },
  statItem: { alignItems: 'center', flex: 1 },
  statNum: { fontSize: 21, fontWeight: '900' },
  tabsRow: {
    flexDirection: 'row', marginTop: 20, marginHorizontal: 20,
    borderBottomWidth: 1,
  },
  tabItem: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', paddingVertical: 12,
  },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 14,
  },
  gridCard: {
    width: '48%', height: 150, borderRadius: 16, padding: 12,
    justifyContent: 'space-between', marginBottom: 12, overflow: 'hidden',
  },
  gridType: { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  gridText: { color: '#FFF', fontSize: 13, fontWeight: '700', lineHeight: 18 },
  gridPlay: {
    position: 'absolute', top: 10, right: 10, width: 28, height: 28,
    borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  personRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  smallAvatar: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  input: { borderWidth: 1, borderRadius
    : 12, padding: 12, marginBottom: 10 },
  gradientBtn: { padding: 14, borderRadius: 12, alignItems: 'center' },
});
