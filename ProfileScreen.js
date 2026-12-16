import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal, StyleSheet } from 'react-native';
import SettingsModal from './SettingsModal';
import UserProfileModal from './UserProfileModal';

const MY_FOLLOWERS = [
  { handle: 'anna_ton', name: 'Анна TON', color: '#DB2777' },
  { handle: 'alex_design', name: 'Алексей Дизайнер', color: '#059669' },
  { handle: 'maria_style', name: 'Мария Мода', color: '#D97706' },
];

const MY_FOLLOWING = [
  { handle: 'crypto_art', name: 'Артём Крипто', color: '#7C3AED' },
  { handle: 'anna_ton', name: 'Анна TON', color: '#DB2777' },
];

export default function ProfileScreen({ theme, isDark, setIsDark, phone, onLogout, posts, reels }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [myListModal, setMyListModal] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);

  const [userName, setUserName] = useState('Создатель Vest');
  const [userHandle, setUserHandle] = useState('@vest_creator');
  const [userBio, setUserBio] = useState('Основатель Vest');

  const [isPrivateAccount, setIsPrivateAccount] = useState(false);
  const [hideFollowingList, setHideFollowingList] = useState(false);

  if (settingsOpen) {
    return (
      <SettingsModal
        theme={theme} isDark={isDark} setIsDark={setIsDark} phone={phone}
        userHandle={userHandle} setUserHandle={setUserHandle}
        isPrivateAccount={isPrivateAccount} setIsPrivateAccount={setIsPrivateAccount}
        hideFollowingList={hideFollowingList} setHideFollowingList={setHideFollowingList}
        onClose={() => setSettingsOpen(false)} onLogout={onLogout}
      />
    );
  }

  return (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ paddingBottom: 110 }}>
      <View style={styles.rowBetween}>
        <Text style={[styles.title, { color: theme.text }]}>{userHandle}</Text>
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => setSettingsOpen(true)}>
          <Text style={{ fontSize: 17 }}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.hero, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.avatarRing, { borderColor: theme.primary }]}>
          <View style={[styles.avatarInner, { backgroundColor: theme.primary, borderColor: theme.bg }]}>
            <Text style={styles.avatarText}>{userName[0] || 'V'}</Text>
          </View>
        </View>

        <Text style={[styles.name, { color: theme.text }]}>{userName}</Text>
        <Text style={[styles.bio, { color: theme.textSec }]}>{userBio}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: theme.text }]}>{posts.length + reels.length}</Text>
            <Text style={{ color: theme.textSec, fontSize: 12 }}>Постов</Text>
          </View>
          <TouchableOpacity style={styles.statItem} onPress={() => setMyListModal('followers')}>
            <Text style={[styles.statNum, { color: theme.text }]}>1 280</Text>
            <Text style={{ color: theme.textSec, fontSize: 12 }}>Подписчиков</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statItem} onPress={() => setMyListModal('following')}>
            <Text style={[styles.statNum, { color: theme.text }]}>{hideFollowingList ? '—' : '42'}</Text>
            <Text style={{ color: theme.textSec, fontSize: 12 }}>Подписок</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.outlineBtn, { borderColor: theme.border, width: '100%', marginTop: 8 }]}
          onPress={() => setEditModal(true)}
        >
          <Text style={{ color: theme.text, fontWeight: '600' }}>Редактировать профиль</Text>
        </TouchableOpacity>
      </View>

      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16, marginTop: 20, marginBottom: 10 }}>Мои посты</Text>
      {posts.map((p) => (
        <View key={p.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <Text style={{ fontSize: 13 }}>{p.type === 'Видео' ? '🎬' : '🖼'}</Text>
            <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12 }}>{p.type}</Text>
          </View>
          <Text style={{ color: theme.text }}>{p.caption}</Text>
        </View>
      ))}

      <Modal visible={myListModal !== null} transparent animationType="slide" onRequestClose={() => setMyListModal(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setMyListModal(null)} />
          <View style={{ backgroundColor: theme.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, height: '65%' }}>
            <View style={styles.rowBetween}>
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17 }}>
                {myListModal === 'followers' ? 'Подписчики' : hideFollowingList ? 'Подписки (скрыты)' : 'Подписки'}
              </Text>
              <TouchableOpacity onPress={() => setMyListModal(null)}>
                <Text style={{ fontSize: 22, color: theme.textSec }}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ marginTop: 12 }}>
              {(myListModal === 'followers' ? MY_FOLLOWERS : MY_FOLLOWING).map((person) => (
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
                  <Text style={{ color: theme.textSec, fontSize: 18 }}>›</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={editModal} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: theme.surface, padding: 20, borderRadius: 20 }}>
            <Text style={{ color: theme.text, fontSize: 17, fontWeight: '800', marginBottom: 14 }}>Редактировать</Text>
            <TextInput value={userName} onChangeText={setUserName} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <TextInput value={userBio} onChangeText={setUserBio} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <TouchableOpacity style={[styles.gradientBtn, { backgroundColor: theme.primary }]} onPress={() => setEditModal(false)}>
              <Text style={{ color: theme.bg, fontWeight: '800' }}>Сохранить</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <UserProfileModal username={viewingUser} theme={theme} posts={posts} onClose={() => setViewingUser(null)} onMessageUser={() => setViewingUser(null)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 20, fontWeight: '900', letterSpacing: 0.3 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  hero: { padding: 20, borderRadius: 24, borderWidth: 1, alignItems: 'center' },
  avatarRing: { width: 90, height: 90, borderRadius: 45, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  avatarInner: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: '900' },
  name: { fontSize: 22, fontWeight: '900' },
  bio: { fontSize: 13, textAlign: 'center', marginTop: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginVertical: 16 },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '900' },
  card: { padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  personRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  smallAvatar: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 10 },
  outlineBtn: { padding: 14, borderRadius: 12, alignItems: 'center', borderWidth: 1 },
  gradientBtn: { padding: 14, borderRadius: 12, alignItems: 'center' },
});
