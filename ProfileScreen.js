import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal, Alert, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import NftCard from './NftCard';
import SettingsModal from './SettingsModal';
import UserProfileModal from './UserProfileModal';

const VSD_PACKS = [
  { amount: 100, rub: '149 ₽' },
  { amount: 500, rub: '690 ₽' },
  { amount: 1000, rub: '1 290 ₽' },
  { amount: 5000, rub: '5 990 ₽' },
];

const MY_FOLLOWERS = [
  { handle: 'anna_ton', name: 'Анна TON', color: '#DB2777' },
  { handle: 'alex_design', name: 'Алексей Дизайнер', color: '#059669' },
  { handle: 'maria_style', name: 'Мария Мода', color: '#D97706' },
];

const MY_FOLLOWING = [
  { handle: 'crypto_art', name: 'Артём Крипто', color: '#7C3AED' },
  { handle: 'anna_ton', name: 'Анна TON', color: '#DB2777' },
];

export default function ProfileScreen({ theme, isDark, setIsDark, phone, onLogout, posts, reels, nfts, onAddNft }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [nftModal, setNftModal] = useState(false);
  const [topupModal, setTopupModal] = useState(false);

  const [profileTab, setProfileTab] = useState('shop');
  const [vsdBalance, setVsdBalance] = useState(1200);
  const [ownedIds, setOwnedIds] = useState([]);

  const [isPrivateAccount, setIsPrivateAccount] = useState(false);
  const [hideFollowingList, setHideFollowingList] = useState(false);
  const [myListModal, setMyListModal] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);

  const [userName, setUserName] = useState('Создатель Vest');
  const [userHandle, setUserHandle] = useState('@vest_creator');
  const [userBio, setUserBio] = useState('Основатель Vest • Магазин NFT и VSD');

  const [nftTitle, setNftTitle] = useState('');
  const [nftPrice, setNftPrice] = useState('');
  const [nftStyle, setNftStyle] = useState('gold');

  const handleBuyNft = (item) => {
    if (ownedIds.includes(item.id)) {
      Alert.alert('Уже куплено', 'Этот NFT уже в вашей коллекции.');
      return;
    }
    if (vsdBalance < item.priceVsd) {
      Alert.alert('Недостаточно VSD', 'Пополните баланс VSD.');
      setTopupModal(true);
      return;
    }
    setVsdBalance(vsdBalance - item.priceVsd);
    setOwnedIds([...ownedIds, item.id]);
    Alert.alert('Поздравляем!', 'Вы купили ' + item.title + ' за ' + item.priceVsd + ' VSD!');
  };

  const handleReleaseNft = () => {
    const priceNum = parseInt(nftPrice, 10);
    if (!nftTitle.trim() || !priceNum) {
      Alert.alert('Ошибка', 'Введите название и цену в VSD');
      return;
    }
    onAddNft({
      id: Date.now().toString(),
      title: nftTitle,
      emoji: '💎',
      priceVsd: priceNum,
      supply: '1 / 50',
      desc: 'Эксклюзив от создателя Vest',
      styleType: nftStyle,
    });
    setNftTitle('');
    setNftPrice('');
    setNftModal(false);
    setProfileTab('shop');
  };

  if (settingsOpen) {
    return (
      <SettingsModal
        theme={theme} isDark={isDark} setIsDark={setIsDark} phone={phone}
        userHandle={userHandle} setUserHandle={setUserHandle}
        vsdBalance={vsdBalance} setVsdBalance={setVsdBalance}
        isPrivateAccount={isPrivateAccount} setIsPrivateAccount={setIsPrivateAccount}
        hideFollowingList={hideFollowingList} setHideFollowingList={setHideFollowingList}
        onOpenTopup={() => { setSettingsOpen(false); setTopupModal(true); }}
        onClose={() => setSettingsOpen(false)} onLogout={onLogout}
      />
    );
  }

  return (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ paddingBottom: 110 }}>
      {/* Верхняя строка */}
      <View style={styles.rowBetween}>
        <TouchableOpacity onPress={() => setSettingsOpen(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name={isPrivateAccount ? 'lock-closed' : 'at'} size={18} color={theme.text} />
          <Text style={[styles.title, { color: theme.text }]}>{userHandle.replace('@', '')}</Text>
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={() => setTopupModal(true)} style={{ borderRadius: 12, overflow: 'hidden' }}>
            <LinearGradient
              colors={['#F59E0B', '#F97316']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.vsdPill}
            >
              <Ionicons name="star" size={13} color="#FFF" />
              <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 13 }}>{vsdBalance} VSD</Text>
              <Ionicons name="add" size={14} color="#FFF" />
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => setSettingsOpen(true)}>
            <Ionicons name="settings-outline" size={18} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero профиля */}
      <View style={[styles.hero, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <LinearGradient
          colors={theme.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarRing}
        >
          <View style={[styles.avatarInner, { backgroundColor: theme.primary, borderColor: theme.surface }]}>
            <Text style={styles.avatarText}>{userName[0] || 'V'}</Text>
          </View>
        </LinearGradient>

        <Text style={[styles.name, { color: theme.text }]}>{userName}</Text>
        <Text style={[styles.bio, { color: theme.textSec }]}>{userBio}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: theme.text }]}>{posts.length + reels.length}</Text>
            <Text style={{ color: theme.textSec, fontSize: 12 }}>Постов</Text>
          </View>
          <TouchableOpacity style={styles.statItem} onPress={() => setMyListModal('followers')}>
            <Text style={[styles.statNum, { color: theme.text }]}>1 280</Text>
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>Подписчиков</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statItem} onPress={() => setMyListModal('following')}>
            <Text style={[styles.statNum, { color: theme.text }]}>{hideFollowingList ? '🙈 42' : '42'}</Text>
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>Подписок</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', gap: 10, width: '100%', marginTop: 8 }}>
          <TouchableOpacity
            style={[styles.outlineBtn, { borderColor: theme.border, flex: 1 }]}
            onPress={() => setEditModal(true)}
          >
            <Ionicons name="create-outline" size={16} color={theme.text} />
            <Text style={{ color: theme.text, fontWeight: '600', marginLeft: 4 }}>Изменить</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ flex: 1, borderRadius: 12, overflow: 'hidden' }} onPress={() => setNftModal(true)}>
            <LinearGradient
              colors={theme.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientBtn}
            >
              <Ionicons name="add-circle-outline" size={16} color="#FFF" />
              <Text style={{ color: '#FFF', fontWeight: '800', marginLeft: 4 }}>Выпустить NFT</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      {/* Табы */}
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 14, marginBottom: 12 }}>
        {[
          { k: 'shop', l: 'Магазин', icon: 'storefront-outline' },
          { k: 'my_nft', l: `Мои (${ownedIds.length})`, icon: 'albums-outline' },
          { k: 'posts', l: 'Посты', icon: 'grid-outline' },
        ].map((t) => (
          <TouchableOpacity
            key={t.k}
            onPress={() => setProfileTab(t.k)}
            style={[styles.tabPill, { backgroundColor: profileTab === t.k ? theme.primary : theme.card }]}
          >
            <Ionicons name={t.icon} size={14} color={profileTab === t.k ? '#FFF' : theme.textSec} />
            <Text style={{ color: profileTab === t.k ? '#FFF' : theme.text, fontWeight: '700', fontSize: 13 }}>{t.l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {profileTab === 'shop' ? (
        <View style={styles.grid}>
          {nfts.map((n) => (
            <NftCard key={n.id} item={n} theme={theme} owned={ownedIds.includes(n.id)} onBuy={() => handleBuyNft(n)} />
          ))}
        </View>
      ) : profileTab === 'my_nft' ? (
        <View style={styles.grid}>
          {nfts.filter((n) => ownedIds.includes(n.id)).map((n) => (
            <NftCard key={n.id} item={n} theme={theme} owned={true} onBuy={() => {}} />
          ))}
        </View>
      ) : (
        posts.map((p) => (
          <View key={p.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <Ionicons name={p.type === 'Видео' ? 'videocam-outline' : 'image-outline'} size={13} color={theme.primary} />
              <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12 }}>{p.type}</Text>
            </View>
            <Text style={{ color: theme.text }}>{p.caption}</Text>
          </View>
        ))
      )}

      {/* Модалка подписчики/подписки */}
      <Modal visible={myListModal !== null} transparent animationType="slide" onRequestClose={() => setMyListModal(null)}>
        <View style={styles.sheetBg}>
          <View style={[styles.sheetCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: theme.textSec, opacity: 0.4, alignSelf: 'center', marginBottom: 14 }} />
            <View style={styles.rowBetween}>
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17 }}>
                {myListModal === 'followers' ? 'Подписчики' : hideFollowingList ? 'Подписки (скрыты)' : 'Подписки'}
              </Text>
              <TouchableOpacity onPress={() => setMyListModal(null)}>
                <Ionicons name="close" size={22} color={theme.textSec} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ marginTop: 12 }}>
              {(myListModal === 'followers' ? MY_FOLLOWERS : MY_FOLLOWING).map((person) => (
                <TouchableOpacity
                  key={person.handle}
                  style={[styles.personRow, { borderBottomColor: theme.border }]}
                  onPress={() => {
                    setMyListModal(null);
                    setViewingUser(person.handle);
                  }}
                >
                  <View style={[styles.smallAvatar, { backgroundColor: person.color }]}>
                    <Text style={{ color: '#FFF', fontWeight: '800' }}>{person.name[0]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.text, fontWeight: '700' }}>{person.name}</Text>
                    <Text style={{ color: theme.textSec, fontSize: 12 }}>{'@' + person.handle}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={theme.textSec} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Пополнение VSD */}
      <Modal visible={topupModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Пополнить VSD</Text>
              <TouchableOpacity onPress={() => setTopupModal(false)}>
                <Ionicons name="close" size={22} color={theme.textSec} />
              </TouchableOpacity>
            </View>
            {VSD_PACKS.map((p) => (
              <TouchableOpacity
                key={p.amount}
                style={[styles.packRow, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => {
                  setVsdBalance(vsdBalance + p.amount);
                  setTopupModal(false);
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="star" size={16} color="#F59E0B" />
                  <Text style={{ color: '#F59E0B', fontWeight: '900' }}>{p.amount} VSD</Text>
                </View>
                <Text style={{ color: theme.text, fontWeight: '700' }}>{p.rub}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={[styles.outlineBtn, { borderColor: theme.border, marginTop: 6 }]} onPress={() => setTopupModal(false)}>
              <Text style={{ color: theme.text }}>Закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Выпуск NFT */}
      <Modal visible={nftModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Выпустить NFT</Text>
              <TouchableOpacity onPress={() => setNftModal(false)}>
                <Ionicons name="close" size={22} color={theme.textSec} />
              </TouchableOpacity>
            </View>
            <TextInput value={nftTitle} onChangeText={setNftTitle} placeholder="Название NFT" placeholderTextColor={theme.textSec} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <TextInput value={nftPrice} onChangeText={setNftPrice} keyboardType="number-pad" placeholder="Цена в VSD (500)" placeholderTextColor={theme.textSec} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.outlineBtn, { flex: 1, borderColor: theme.border }]} onPress={() => setNftModal(false)}>
                <Text style={{ color: theme.text }}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1, borderRadius: 12, overflow: 'hidden' }} onPress={handleReleaseNft}>
                <LinearGradient colors={theme.gradient} style={styles.gradientBtn}>
                  <Text style={{ color: '#FFF', fontWeight: '800' }}>В магазин</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Редактирование профиля */}
      <Modal visible={editModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Редактировать</Text>
              <TouchableOpacity onPress={() => setEditModal(false)}>
                <Ionicons name="close" size={22} color={theme.textSec} />
              </TouchableOpacity>
            </View>
            <TextInput value={userName} onChangeText={setUserName} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <TextInput value={userBio} onChangeText={setUserBio} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <TouchableOpacity style={{ borderRadius: 12, overflow: 'hidden' }} onPress={() => setEditModal(false)}>
              <LinearGradient colors={theme.gradient} style={styles.gradientBtn}>
                <Text style={{ color: '#FFF', fontWeight: '800' }}>Сохранить</Text>
              </LinearGradient>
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
  vsdPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  hero: { padding: 20, borderRadius: 24, borderWidth: 1, alignItems: 'center' },
  avatarRing: { width: 90, height: 90, borderRadius: 45, padding: 3, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  avatarInner: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: '900' },
  name: { fontSize: 22, fontWeight: '900' },
  bio: { fontSize: 13, textAlign: 'center', marginTop: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginVertical: 16 },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '900' },
  tabPill: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, paddingVertical: 10, borderRadius: 12, justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  cardTitle: { fontSize: 17, fontWeight: '800' },
  packRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  outlineBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 12, borderWidth: 1 },
  gradientBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 12 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
  modalCard: { padding: 20, borderRadius: 20, borderWidth: 1 },
  sheetBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheetCard: { height: '65%', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, borderTopWidth: 1 },
  personRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  smallAvatar: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 10 },
});
