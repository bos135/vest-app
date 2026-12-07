import React, { useState } from 'react';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal, Alert, StyleSheet } from 'react-native';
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
      <View style={styles.rowBetween}>
        <TouchableOpacity onPress={() => setSettingsOpen(true)}>
          <Text style={[styles.title, { color: theme.text }]}>
            {(isPrivateAccount ? '🔒 ' : '') + userHandle}
          </Text>
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={[styles.vsdPill, { backgroundColor: '#F59E0B22', borderColor: '#F59E0B' }]} onPress={() => setTopupModal(true)}>
            <Text style={{ color: '#F59E0B', fontWeight: '900', fontSize: 13 }}>{'⭐ ' + vsdBalance + ' VSD +'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btnSmall, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => setSettingsOpen(true)}>
            <Text style={{ color: theme.text, fontWeight: '600' }}>Настройки</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.hero, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Text style={styles.avatarText}>{userName[0] || 'V'}</Text>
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
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>Подписчиков</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statItem} onPress={() => setMyListModal('following')}>
            <Text style={[styles.statNum, { color: theme.text }]}>{hideFollowingList ? '🙈 42' : '42'}</Text>
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>Подписок</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', gap: 10, width: '100%', marginTop: 8 }}>
          <TouchableOpacity style={[styles.outlineBtn, { borderColor: theme.border, flex: 1 }]} onPress={() => setEditModal(true)}>
            <Text style={{ color: theme.text, fontWeight: '600' }}>Изменить профиль</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.accentBtn, { backgroundColor: theme.accent }]} onPress={() => setNftModal(true)}>
            <Text style={{ color: '#FFF', fontWeight: '800' }}>+ Выпустить NFT</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 6, marginTop: 14, marginBottom: 12 }}>
        {[
          { k: 'shop', l: 'Магазин NFT' },
          { k: 'my_nft', l: 'Мои (' + ownedIds.length + ')' },
          { k: 'posts', l: 'Посты' },
        ].map((t) => (
          <TouchableOpacity key={t.k} onPress={() => setProfileTab(t.k)} style={[styles.tabPill, { backgroundColor: profileTab === t.k ? theme.primary : theme.card }]}>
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
            <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12, marginBottom: 4 }}>{p.type}</Text>
            <Text style={{ color: theme.text }}>{p.caption}</Text>
          </View>
        ))
      )}

      <Modal visible={myListModal !== null} transparent animationType="slide" onRequestClose={() => setMyListModal(null)}>
        <View style={styles.sheetBg}>
          <View style={[styles.sheetCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.rowBetween}>
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>
                {myListModal === 'followers' ? 'Ваши подписчики' : hideFollowingList ? 'Ваши подписки (Скрыты 🙈)' : 'Ваши подписки'}
              </Text>
              <TouchableOpacity onPress={() => setMyListModal(null)}>
                <Text style={{ color: theme.primary, fontWeight: '700' }}>Закрыть</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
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
                  <Text style={{ color: theme.primary, fontWeight: '700' }}>Профиль ›</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={topupModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 10 }]}>Пополнить баланс VSD ⭐</Text>
            {VSD_PACKS.map((p) => (
              <TouchableOpacity
                key={p.amount}
                style={[styles.packRow, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => {
                  setVsdBalance(vsdBalance + p.amount);
                  setTopupModal(false);
                }}
              >
                <Text style={{ color: '#F59E0B', fontWeight: '900' }}>{'⭐ ' + p.amount + ' VSD'}</Text>
                <Text style={{ color: theme.text, fontWeight: '700' }}>{p.rub}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={[styles.outlineBtn, { borderColor: theme.border, marginTop: 6 }]} onPress={() => setTopupModal(false)}>
              <Text style={{ color: theme.text }}>Закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={nftModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 12 }]}>Выпустить NFT в магазин</Text>
            <TextInput value={nftTitle} onChangeText={setNftTitle} placeholder="Название NFT" placeholderTextColor={theme.textSec} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <TextInput value={nftPrice} onChangeText={setNftPrice} keyboardType="number-pad" placeholder="Цена в VSD (500)" placeholderTextColor={theme.textSec} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.outlineBtn, { flex: 1, borderColor: theme.border }]} onPress={() => setNftModal(false)}>
                <Text style={{ color: theme.text }}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.primaryBtn, { flex: 1, backgroundColor: theme.accent }]} onPress={handleReleaseNft}>
                <Text style={{ color: '#FFF', fontWeight: '700' }}>В магазин</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={editModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 12 }]}>Редактировать</Text>
            <TextInput value={userName} onChangeText={setUserName} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <TextInput value={userBio} onChangeText={setUserBio} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
                        <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: theme.primary }]} onPress={() => setEditModal(false)}>
              <Text style={{ color: '#FFF', fontWeight: '700' }}>Сохранить</Text>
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
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '800' },
  vsdPill: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 12, borderWidth: 1 },
  btnSmall: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10, borderWidth: 1 },
  hero: { padding: 18, borderRadius: 20, borderWidth: 1, alignItems: 'center' },
  avatar: { width: 74, height: 74, borderRadius: 37, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  avatarText: { color: '#FFF', fontSize: 30, fontWeight: '800' },
  name: { fontSize: 19, fontWeight: '800' },
  bio: { fontSize: 13, textAlign: 'center', marginTop: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginVertical: 14 },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: 18, fontWeight: '800' },
  tabPill: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  packRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  outlineBtn: { padding: 12, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  accentBtn: { paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12, justifyContent: 'center' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modalCard: { padding: 20, borderRadius: 18, borderWidth: 1 },
  sheetBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheetCard: { height: '65%', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, borderTopWidth: 1 },
  personRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  smallAvatar: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 10 },
  primaryBtn: { padding: 14, borderRadius: 12, alignItems: 'center' },
});
