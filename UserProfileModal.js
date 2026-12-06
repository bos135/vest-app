import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, SafeAreaView, StyleSheet } from 'react-native';

const USERS_DB = {
  vest_creator: {
    name: 'Создатель Vest',
    bio: 'Основатель соцсети Vest • Рилсы, Фото и редкие NFT',
    followers: 1280,
    following: 42,
    color: '#2563EB',
    nfts: ['Vest Genesis 💎', 'Golden Crown 👑'],
  },
  crypto_art: {
    name: 'Артём Крипто',
    bio: 'Цифровой художник • Создаю коллекции на TON и VSD',
    followers: 840,
    following: 115,
    color: '#7C3AED',
    nfts: ['Cyber Dragon 🐉'],
  },
  anna_ton: {
    name: 'Анна TON',
    bio: 'Обзоры Web3, путешествия и эстетика ✨',
    followers: 3420,
    following: 210,
    color: '#DB2777',
    nfts: ['Rocket Pass 🚀', 'Golden Crown 👑'],
  },
  alex_design: {
    name: 'Алексей Дизайнер',
    bio: 'UI/UX дизайнер • Делаю красивые интерфейсы',
    followers: 590,
    following: 89,
    color: '#059669',
    nfts: ['Vest Genesis 💎'],
  },
  maria_style: {
    name: 'Мария Мода',
    bio: 'Стиль, съемки рилсов и лайфстайл 🎬',
    followers: 2150,
    following: 340,
    color: '#D97706',
    nfts: ['Golden Crown 👑'],
  },
};

export default function UserProfileModal({ username, theme, posts, onClose, onMessageUser }) {
  const [followed, setFollowed] = useState(false);
  const [subTab, setSubTab] = useState('posts');

  if (!username) return null;

  const clean = username.replace('@', '');
  const info = USERS_DB[clean] || {
    name: clean,
    bio: 'Пользователь приложения Vest',
    followers: 120,
    following: 35,
    color: '#3B82F6',
    nfts: ['Rocket Pass 🚀'],
  };

  const userPosts = posts.filter((p) => p.author.replace('@', '') === clean);
  const followersCount = info.followers + (followed ? 1 : 0);

  return (
    <Modal visible={Boolean(username)} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={onClose} style={{ width: 70 }}>
            <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 16 }}>← Назад</Text>
          </TouchableOpacity>
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>@{clean}</Text>
          <View style={{ width: 70 }} />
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
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: theme.text }]}>{followersCount}</Text>
                <Text style={{ color: theme.textSec, fontSize: 12 }}>Подписчиков</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: theme.text }]}>{info.following}</Text>
                <Text style={{ color: theme.textSec, fontSize: 12 }}>Подписок</Text>
              </View>
            </View>
          </View>

          <Text style={[styles.name, { color: theme.text }]}>{info.name}</Text>
          <Text style={[styles.bio, { color: theme.textSec }]}>{info.bio}</Text>

          <View style={styles.btnRow}>
            <TouchableOpacity
              onPress={() => setFollowed(!followed)}
              style={[
                styles.actionBtn,
                {
                  backgroundColor: followed ? theme.card : theme.primary,
                  borderColor: theme.border,
                  borderWidth: followed ? 1 : 0,
                },
              ]}
            >
              <Text style={{ color: followed ? theme.text : '#FFF', fontWeight: '800' }}>
                {followed ? 'Вы подписаны ✓' : 'Подписаться'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onClose();
                onMessageUser('@' + clean);
              }}
              style={[styles.actionBtn, { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 }]}
            >
              <Text style={{ color: theme.text, fontWeight: '800' }}>Написать</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.tabsRow, { borderTopColor: theme.border, borderBottomColor: theme.border }]}>
            <TouchableOpacity onPress={() => setSubTab('posts')} style={styles.tabItem}>
              <Text style={{ color: subTab === 'posts' ? theme.primary : theme.textSec, fontWeight: '800' }}>
                Публикации
              </Text>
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
                : [{ id: 'def', type: 'Фото', caption: `Первая публикация @${clean} в Vest`, color: info.color }]
              ).map((p) => (
                <View key={p.id} style={[styles.gridCard, { backgroundColor: p.color }]}>
                  <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '800', opacity: 0.85 }}>{p.type}</Text>
                  <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '700' }} numberOfLines={3}>
                    {p.caption}
                  </Text>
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
        </ScrollView>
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
  tabsRow: { flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, marginBottom: 14 },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCard: { width: '48%', height: 140, borderRadius: 14, padding: 12, justifyContent: 'space-between', marginBottom: 12 },
  nftRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1, marginBottom: 10 },
});

  
