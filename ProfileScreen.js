import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Switch, TextInput, Modal, Alert, StyleSheet } from 'react-native';

export default function ProfileScreen({ theme, isDark, setIsDark, phone, onLogout, posts, reels, nfts, onOpenNftModal }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [profileTab, setProfileTab] = useState('posts');
  const [vip, setVip] = useState(false);
  const [userName, setUserName] = useState('Создатель Vest');
  const [userBio, setUserBio] = useState('Рилсы, Фото, Видео, NFT и платные подписки');

  if (settingsOpen) {
    return (
      <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ paddingBottom: 110 }}>
        <View style={styles.rowBetween}>
          <TouchableOpacity onPress={() => setSettingsOpen(false)}>
            <Text style={{ color: theme.primary, fontSize: 16, fontWeight: '700' }}>Назад</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>Настройки</Text>
          <View style={{ width: 45 }} />
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Тема оформления</Text>
              <Text style={{ color: theme.textSec, marginTop: 4 }}>
                {isDark ? 'Черная тема' : 'Белая тема'}
              </Text>
            </View>
            <Switch value={isDark} onValueChange={setIsDark} trackColor={{ true: theme.primary }} />
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Аккаунт</Text>
          <Text style={{ color: theme.textSec, marginTop: 6 }}>Телефон: {phone}</Text>
          <Text style={{ color: theme.textSec, marginTop: 4 }}>Сервер: РФ (работает без VPN)</Text>
          <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
            <Text style={{ color: '#EF4444', fontWeight: '700' }}>Выйти из аккаунта</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ paddingBottom: 110 }}>
      <View style={styles.rowBetween}>
        <Text style={[styles.title, { color: theme.text }]}>@vest_creator</Text>
        <TouchableOpacity
          style={[styles.btnSmall, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={() => setSettingsOpen(true)}
        >
          <Text style={{ color: theme.text, fontWeight: '600' }}>Настройки</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.hero, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Text style={styles.avatarText}>{userName[0] || 'V'}</Text>
        </View>
        <Text style={[styles.name, { color: theme.text }]}>
          {userName} {vip ? '[VIP]' : ''}
        </Text>
        <Text style={[styles.bio, { color: theme.textSec }]}>{userBio}</Text>

        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: theme.text }]}>{posts.length + reels.length}</Text>
            <Text style={{ color: theme.textSec, fontSize: 12 }}>Постов</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: theme.text }]}>1 280</Text>
            <Text style={{ color: theme.textSec, fontSize: 12 }}>Подписчиков</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: theme.text }]}>{nfts.length}</Text>
            <Text style={{ color: theme.textSec, fontSize: 12 }}>NFT</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
          <TouchableOpacity
            style={[styles.outlineBtn, { borderColor: theme.border, flex: 1 }]}
            onPress={() => setEditModal(true)}
          >
            <Text style={{ color: theme.text, fontWeight: '600' }}>Изменить профиль</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.accentBtn, { backgroundColor: theme.accent }]}
            onPress={onOpenNftModal}
          >
            <Text style={{ color: '#FFF', fontWeight: '700' }}>+ NFT</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Вкладки внутри профиля: Публикации и NFT/VIP */}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 16, marginBottom: 12 }}>
        <TouchableOpacity
          onPress={() => setProfileTab('posts')}
          style={[styles.tabPill, { backgroundColor: profileTab === 'posts' ? theme.primary : theme.card }]}
        >
          <Text style={{ color: profileTab === 'posts' ? '#FFF' : theme.text, fontWeight: '700' }}>Публикации</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setProfileTab('nft')}
          style={[styles.tabPill, { backgroundColor: profileTab === 'nft' ? theme.accent : theme.card }]}
        >
          <Text style={{ color: profileTab === 'nft' ? '#FFF' : theme.text, fontWeight: '700' }}>NFT и VIP</Text>
        </TouchableOpacity>
      </View>

      {profileTab === 'posts' ? (
        posts.map((p) => (
          <View key={p.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12, marginBottom: 4 }}>{p.type}</Text>
            <Text style={{ color: theme.text }}>{p.caption}</Text>
          </View>
        ))
      ) : (
        <View>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.accent }]}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Vest VIP Подписка (299 руб/мес)</Text>
            <Text style={{ color: theme.textSec, marginVertical: 6 }}>Доступ к закрытым чатам и эксклюзивным рилсам</Text>
            <TouchableOpacity
              style={[styles.primaryBtn, { backgroundColor: vip ? '#10B981' : theme.accent }]}
              onPress={() => setVip(!vip)}
            >
              <Text style={{ color: '#FFF', fontWeight: '700' }}>{vip ? 'Подписка активна' : 'Оформить подписку'}</Text>
            </TouchableOpacity>
          </View>

          {nfts.map((n) => (
            <View key={n.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={styles.rowBetween}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>{n.title}</Text>
                <Text style={{ color: theme.primary, fontWeight: '700' }}>{n.price}</Text>
              </View>
              <Text style={{ color: theme.textSec, marginVertical: 8 }}>{n.desc}</Text>
              <TouchableOpacity
                style={[styles.outlineBtn, { borderColor: theme.primary }]}
                onPress={() => Alert.alert('Покупка NFT', `Заявка на покупку "${n.title}" отправлена.`)}
              >
                <Text style={{ color: theme.primary, fontWeight: '700' }}>Купить NFT</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <Modal visible={editModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 12 }]}>Редактировать</Text>
            <TextInput
              value={userName}
              onChangeText={setUserName}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />
            <TextInput
              value={userBio}
              onChangeText={setUserBio}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />
            <TouchableOpacity
              style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
              onPress={() => setEditModal(false)}
            >
              <Text style={{ color: '#FFF', fontWeight: '700' }}>Сохранить</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '800' },
  card: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  btnSmall: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  hero: { padding: 20, borderRadius: 20, borderWidth: 1, alignItems: 'center' },
  avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '800' },
  bio: { fontSize: 14, textAlign: 'center', marginVertical: 8 },
  stats: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginVertical: 14 },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: 18, fontWeight: '800' },
  tabPill: { flex: 1, paddingVertical: 10, borderRadius: 14, alignItems: 'center' },
    outlineBtn: { padding: 12, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  accentBtn: { paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12, justifyContent: 'center' },
  logoutBtn: { marginTop: 16, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#EF4444', alignItems: 'center' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modalCard: { padding: 20, borderRadius: 18, borderWidth: 1 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 10 },
  primaryBtn: { padding: 14, borderRadius: 12, alignItems: 'center' },
});
