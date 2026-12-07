import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, SafeAreaView, Alert, StyleSheet } from 'react-native';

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
      { handle: 'maria_style', name: 'Мария Мода', color: '#D97706' },
    ],
    followingList: [
      { handle: 'crypto_art', name: 'Артём Крипто', color: '#7C3AED' },
      { handle: 'anna_ton', name: 'Анна TON', color: '#DB2777' },
    ],
  },
  crypto_art: {
    name: 'Артём Крипто',
    bio: 'Цифровой художник • Создаю коллекции на TON и VSD',
    followers: 840,
    following: 115,
    isPrivate: true,
    hideFollowing: true,
    color: '#7C3AED',
    nfts: ['Cyber Dragon 🐉'],
    followersList: [
      { handle: 'vest_creator', name: 'Создатель Vest', color: '#2563EB' },
      { handle: 'maria_style', name: 'Мария Мода', color: '#D97706' },
    ],
    followingList: [
      { handle: 'vest_creator', name: 'Создатель Vest', color: '#2563EB' },
    ],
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
    followersList: [
      { handle: 'alex_design', name: 'Алексей Дизайнер', color: '#059669' },
      { handle: 'vest_creator', name: 'Создатель Vest', color: '#2563EB' },
    ],
    followingList: [
      { handle: 'vest_creator', name: 'Создатель Vest', color: '#2563EB' },
      { handle: 'maria_style', name: 'Мария Мода', color: '#D97706' },
    ],
  },
};

export default function UserProfileModal({ username, theme, posts, onClose, onMessageUser }) {
  const [selectedUser, setSelectedUser] = useState(null);
  const [followedMap, setFollowedMap] = useState({});
  const [requestedMap, setRequestedMap] = useState({});
  const [subTab, setSubTab] = useState('posts');
  const [listType, setListType] = useState(null); // 'followers' | 'following' | null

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

  const isFollowed = Boolean(followedMap[clean]);
  const isRequested = Boolean(requestedMap[clean]);
  const canViewContent = !info.isPrivate || isFollowed;

  const userPosts = posts.filter((p) => p.author.replace('@', '') === clean);
  const followersCount = info.followers + (isFollowed ? 1 : 0);

  const handleFollowPress = () => {
    if (isFollowed) {
      setFollowedMap({ ...followedMap, [clean]: false });
      return;
    }
    if (info.isPrivate) {
      const nextReq = !isRequested;
      setRequestedMap({ ...requestedMap, [clean]: nextReq });
      if (nextReq) {
        Alert.alert('Запрос отправлен', `Это закрытый профиль. Ожидайте подтверждения от @${clean}.`);
      }
      return;
    }
    setFollowedMap({ ...followedMap, [clean]: true });
  };

  const openList = (type) => {
    if (!canViewContent) {
      Alert.alert('Закрытый профиль', 'Подпишитесь на пользователя, чтобы видеть его подписчиков и подписки.');
      return;
    }
    if (type === 'following' && info.hideFollowing) {
      Alert.alert('Подписки скрыты', `Пользователь @${clean} скрыл список своих подписок в настройках.`);
      return;
    }
    setListType(type);
  };

  const currentPeopleList = listType === 'followers' ? info.followersList : info.followingList;

  return (
    <Modal visible={Boolean(activeUsername)} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity
            onPress={() => {
              if (selectedUser) {
                setSelectedUser(null);
              } else {
                onClose();
              }
            }}
            style={{ width: 80 }}
          >
            <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 16 }}>← Назад</Text>
          </TouchableOpacity>
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>
            {info.isPrivate ? '🔒 ' : ''}@{clean}
          </Text>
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
                <Text style={[styles.statNum, { color: theme.text }]}>{info.hideFollowing ? '🙈' : info.following}</Text>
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
                {isFollowed ? 'Вы подписаны ✓' : isRequested ? 'Запрос отправлен' : info.isPrivate ? 'Запросить подписку' : 'Подписаться'}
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
              <Text style={{ fontSize: 36, marginBottom: 8 }}>🔒</Text>
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>Это закрытый аккаунт</Text>
              <Text style={{ color: theme.textSec, fontSize: 13, textAlign: 'center', marginTop: 4 }}>
                Подпишитесь, чтобы увидеть публикации, подписчиков и коллекцию NFT этого пользователя.
              </Text>
            </View>
          ) : (
            <>
              <View style={[styles.tabsRow, { borderTopColor: theme.border, borderBottomColor: theme.border }]}>
                <TouchableOpacity onPress={() => setSubTab('posts')} style={styles.tabItem}>
                  <Text style={{ color: subTab === 'posts' ? theme.primary : theme.textSec, fontWeight: '800' }}>Публикации</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setSubTab('nfts')} style={styles.tabItem}>
                  <Text style={{ color: subTab === 'nfts' ? theme.accent : theme.textSec, fontWeight: '800' }}>
                    Подарки и NFT ({info.nfts.length})
                  </Text>
                </TouchableOpacity>
              </View>

              {subTab === 'posts' ? (
                <View style={styles.grid}>
                  {(userPosts.length > 0
                    ? userPosts
                    : [{ id: 'def', type: 'Фото', caption: `Публикация @${clean} в Vest`, color: info.color }]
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
                            
