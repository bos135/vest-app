import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, SafeAreaView, Alert, StyleSheet } from 'react-native';
import { IconBack, IconClose, IconCheck, IconLock, IconEyeOff, IconChevronRight } from './Icons';

const USERS_DB = {
  vest_creator: {
    name: 'Создатель Vest',
    bio: 'Основатель соцсети Vest • Рилсы, Фото и редкие NFT',
    followers: 1280,
    following: 42,
    isPrivate: false,
    hideFollowing: false,
    color: '#2563EB',
    nfts: ['Vest Genesis 💎', 'Golden Crown 👑'],
    followersList: [
      { handle: 'anna_ton', name: 'Анна TON', color: '#DB2777' },
      { handle: 'alex_design', name: 'Алексей Дизайнер', color: '#059669' },
    ],
    followingList: [
      { handle: 'crypto_art', name: 'Артём Крипто', color: '#7C3AED' },
      { handle: 'anna_ton', name: 'Анна TON', color: '#DB2777' },
    ],
  },
  crypto_art: {
    name: 'Артём Крипто',
    bio: 'Цифровой художник • Коллекции на TON и VSD',
    followers: 840,
    following: 115,
    isPrivate: true,
    hideFollowing: true,
    color: '#7C3AED',
    nfts: ['Cyber Dragon 🐉'],
    followersList: [{ handle: 'vest_creator', name: 'Создатель Vest', color: '#2563EB' }],
    followingList: [{ handle: 'vest_creator', name: 'Создатель Vest', color: '#2563EB' }],
  },
  anna_ton: {
    name: 'Анна TON',
    bio: 'Обзоры Web3, путешествия и эстетика ✨',
    followers: 3420,
    following: 210,
    isPrivate: false,
    hideFollowing: false,
    color: '#DB2777',
    nfts: ['Rocket Pass 🚀', 'Golden Crown 👑'],
    followersList: [{ handle: 'alex_design', name: 'Алексей Дизайнер', color: '#059669' }],
    followingList: [{ handle: 'vest_creator', name: 'Создатель Vest', color: '#2563EB' }],
  },
};

export default function UserProfileModal({
  username, theme, posts, onClose, onMessageUser,
  subscribedAuthors = [], onToggleSubscribe,
}) {
  const [selectedUser, setSelectedUser] = useState(null);
  const [requestedMap, setRequestedMap] = useState({});
  const [subTab, setSubTab] = useState('posts');
  const [listType, setListType] = useState(null);

  const activeUsername = selectedUser || username;
  if (!activeUsername) return null;

  const clean = activeUsername.replace('@', '');
  const info = USERS_DB[clean] || {
    name: clean,
    bio: 'Пользователь приложения Vest',
    followers: 120,
    following: 35,
    isPrivate: false,
    hideFollowing: false,
    color: '#3B82F6',
    nfts: ['Rocket Pass 🚀'],
    followersList: [{ handle: 'vest_creator', name: 'Создатель Vest', color: '#2563EB' }],
    followingList: [{ handle: 'anna_ton', name: 'Анна TON', color: '#DB2777' }],
  };

  const isFollowed = subscribedAuthors.includes(clean);
  const isRequested = Boolean(requestedMap[clean]);
  const canViewContent = !info.isPrivate || isFollowed;
  const userPosts = posts.filter((p) => p.author.replace('@', '') === clean);
  const followersCount = info.followers + (isFollowed ? 1 : 0);

  const handleFollowPress = () => {
    if (isFollowed) {
      if (onToggleSubscribe) onToggleSubscribe(clean);
      return;
    }
    if (info.isPrivate) {
      const nextReq = !isRequested;
      setRequestedMap({ ...requestedMap, [clean]: nextReq });
      if (nextReq) Alert.alert('Запрос отправлен', 'Это закрытый профиль. Ожидайте подтверждения от @' + clean);
      return;
    }
    if (onToggleSubscribe) onToggleSubscribe(clean);
  };

  const openList = (type) => {
    if (!canViewContent) {
      Alert.alert('Закрытый профиль', 'Подпишитесь, чтобы видеть подписчиков и подписки.');
      return;
    }
    if (type === 'following' && info.hideFollowing) {
      Alert.alert('Подписки скрыты', 'Пользователь @' + clean + ' скрыл список подписок.');
      return;
    }
    setListType(type);
  };

  const currentPeopleList = listType === 'followers' ? info.followersList : info.followingList;

  return (
    <Modal visible={Boolean(activeUsername)} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={() => (selectedUser ? setSelectedUser(null) : onClose())} style={{ width: 80 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <IconBack size={18} color={theme.primary} />
              <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 16 }}>Назад</Text>
            </View>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            {info.isPrivate ? <IconLock size={14} color={theme.text} /> : null}
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>
              {'@' + clean}
            </Text>
          </View>
          <View style={{ width: 80 }} />
        </View>

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          <View style={styles.topRow}>
            <View style={[styles.avatar, { backgroundColor: info.color }]}>
              <Text style={styles.avatarText}>{info.name[0].toUpperCase()}</Text>
            </View>
            <View style={styles.statsWrap}>
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: theme.text }]}>{userPosts.length || 1}</Text>
                <Text style={{ color: theme.textSec, fontSize: 12 }}>Постов</Text>
              </View>
              <TouchableOpacity style={styles.statBox} onPress={() => openList('followers')}>
                <Text style={[styles.statNum, { color: theme.text }]}>{followersCount}</Text>
                <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>Подписчиков</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.statBox} onPress={() => openList('following')}>
                <View style={{ height: 22, justifyContent: 'center' }}>
                  {info.hideFollowing
                    ? <IconEyeOff size={16} color={theme.text} />
                    : <Text style={[styles.statNum, { color: theme.text }]}>{info.following}</Text>
                  }
                </View>
                <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>Подписок</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={[styles.name, { color: theme.text }]}>{info.name}</Text>
          <Text style={[styles.bio, { color: theme.textSec }]}>{info.bio}</Text>

          <View style={styles.btnRow}>
            <TouchableOpacity
              onPress={handleFollowPress}
              style={[
                styles.actionBtn,
                {
                  backgroundColor: isFollowed || isRequested ? theme.card : theme.primary,
                  borderColor: theme.border,
                  borderWidth: isFollowed || isRequested ? 1 : 0,
                },
              ]}
            >
              <Text style={{ color: isFollowed || isRequested ? theme.text : '#FFF', fontWeight: '800' }}>
                {isFollowed ? 'Вы подписаны' : isRequested ? 'Запрос отправлен' : info.isPrivate ? 'Запросить подписку' : 'Подписаться'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setSelectedUser(null);
                onClose();
                onMessageUser('@' + clean);
              }}
              style={[styles.actionBtn, { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 }]}
            >
              <Text style={{ color: theme.text, fontWeight: '800' }}>Написать</Text>
            </TouchableOpacity>
          </View>

          {!canViewContent ? (
            <View style={[styles.privateBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <IconLock size={36} color={theme.text} />
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16, marginTop: 8 }}>Это закрытый аккаунт</Text>
              <Text style={{ color: theme.textSec, fontSize: 13, textAlign: 'center', marginTop: 4 }}>
                Подпишитесь, чтобы увидеть публикации, подписчиков и NFT этого пользователя.
              </Text>
            </View>
          ) : (
            <View>
              <View style={[styles.tabsRow, { borderTopColor: theme.border, borderBottomColor: theme.border }]}>
                <TouchableOpacity onPress={() => setSubTab('posts')} style={styles.tabItem}>
                  <Text style={{ color: subTab === 'posts' ? theme.primary : theme.textSec, fontWeight: '800' }}>Публикации</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setSubTab('nfts')} style={styles.tabItem}>
                  <Text style={{ color: subTab === 'nfts' ? theme.accent : theme.textSec, fontWeight: '800' }}>
                    {'Подарки и NFT (' + info.nfts.length + ')'}
                  </Text>
                </TouchableOpacity>
              </View>

              {subTab === 'posts' ? (
                <View style={styles.grid}>
                  {(userPosts.length > 0
                    ? userPosts
                    : [{ id: 'def', type: 'Фото', caption: 'Публикация @' + clean + ' в Vest', color: info.color }]
                  ).map((p) => (
                    <View key={p.id} style={[styles.gridCard, { backgroundColor: p.color }]}>
                      <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '800', opacity: 0.85 }}>{p.type}</Text>
                      <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '700' }} numberOfLines={3}>{p.caption}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <View>
                  {info.nfts.map((nftName, idx) => (
                    <View key={idx} style={[styles.nftRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                      <Text style={{ color: theme.text, fontWeight: '800', fontSize: 15 }}>{nftName}</Text>
                      <Text style={{ color: '#F59E0B', fontWeight: '700', fontSize: 12 }}>В коллекции</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </ScrollView>

        <Modal visible={listType !== null} transparent animationType="slide" onRequestClose={() => setListType(null)}>
          <View style={styles.modalBg}>
            <View style={[styles.listSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={styles.sheetHeader}>
                <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17 }}>
                  {(listType === 'followers' ? 'Подписчики @' : 'Подписки @') + clean}
                </Text>
                <TouchableOpacity onPress={() => setListType(null)}>
                  <Text style={{ color: theme.primary, fontWeight: '700' }}>Закрыть</Text>
                </TouchableOpacity>
              </View>
              <ScrollView>
                {currentPeopleList.map((person) => (
                  <TouchableOpacity
                    key={person.handle}
                    style={[styles.personRow, { borderBottomColor: theme.border }]}
                    onPress={() => {
                      setListType(null);
                      setSelectedUser(person.handle);
                    }}
                  >
                    <View style={[styles.smallAvatar, { backgroundColor: person.color }]}>
                      <Text style={{ color: '#FFF', fontWeight: '800' }}>{person.name[0]}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '700' }}>{person.name}</Text>
                      <Text style={{ color: theme.textSec, fontSize: 12 }}>{'@' + person.handle}</Text>
                    </View>
                    <IconChevronRight size={18} color={theme.primary} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  avatar: { width: 82, height: 82, borderRadius: 41, justifyContent: 'center', alignItems: 'center', marginRight: 18 },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: '900' },
  statsWrap: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  statBox: { alignItems: 'center' },
  statNum: { fontSize: 18, fontWeight: '800' },
  name: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  bio: { fontSize: 14, lineHeight: 19, marginBottom: 16 },
  btnRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  actionBtn: { flex: 1, paddingVertical: 11, borderRadius: 12, alignItems: 'center' },
  privateBox: { padding: 28, borderRadius: 20, borderWidth: 1, alignItems: 'center', marginTop: 10 },
  tabsRow: { flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, marginBottom: 14 },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCard: { width: '48%', height: 140, borderRadius: 14, padding: 12, justifyContent: 'space-between', marginBottom: 12 },
  nftRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1, marginBottom: 10 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  listSheet: { height: '65%', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, borderTopWidth: 1 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  personRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  smallAvatar: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
});
