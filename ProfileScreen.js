import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal, Alert, StyleSheet } from 'react-native';
import NftCard from './NftCard';
import NftDetailModal from './NftDetailModal';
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

const EMOJI_CHOICES = ['🎁', '🌹', '🧸', '💖', '🐉', '☁️', '🚀', '💎', '🔥', '⭐', '🎨', '🏆', '🦄', '🌟', '💫'];
const ANIMATION_CHOICES = ['pulse', 'float', 'glow', 'spin', 'shake'];

export default function ProfileScreen({ theme, isDark, setIsDark, phone, onLogout, posts, reels, nfts, onAddNft }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [nftModal, setNftModal] = useState(false);
  const [topupModal, setTopupModal] = useState(false);

  const [profileTab, setProfileTab] = useState('shop');
  const [nftFilter, setNftFilter] = useState('gifts');
  const [vsdBalance, setVsdBalance] = useState(1200);
  const [selectedNft, setSelectedNft] = useState(null);
  const [detailVisible, setDetailVisible] = useState(false);

  const [isPrivateAccount, setIsPrivateAccount] = useState(false);
  const [hideFollowingList, setHideFollowingList] = useState(false);
  const [myListModal, setMyListModal] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);

  const [userName, setUserName] = useState('Создатель Vest');
  const [userHandle, setUserHandle] = useState('@vest_creator');
  const [userBio, setUserBio] = useState('Основатель Vest • Магазин NFT и VSD');

  const [nftTitle, setNftTitle] = useState('');
  const [nftPrice, setNftPrice] = useState('');
  const [nftEmoji, setNftEmoji] = useState('🎁');
  const [nftAnimation, setNftAnimation] = useState('pulse');
  const [nftIsGift, setNftIsGift] = useState(true);

  const currentUser = '@vest_creator';

  // ===== Логика NFT =====
  const handleBuyNft = (item) => {
    if (item.owner === currentUser) {
      Alert.alert('Это ваш NFT', 'Вы уже владеете этим NFT.');
      return;
    }
    if (!item.forSale) {
      Alert.alert('Не на продаже', 'Этот NFT не выставлен на продажу.');
      return;
    }
    if (vsdBalance < item.priceVsd) {
      Alert.alert('Недостаточно VSD', 'Пополните баланс VSD.');
      setTopupModal(true);
      return;
    }
    setVsdBalance(vsdBalance - item.priceVsd);
    // Обновляем NFT: owner = текущий, forSale = false
    onAddNft && onAddNft({
      ...item,
      owner: currentUser,
      forSale: false,
    });
    Alert.alert('Поздравляем!', `Вы купили ${item.title} за ⭐ ${item.priceVsd} VSD!`);
  };

  const handleListForSale = (item) => {
    if (item.owner !== currentUser) {
      Alert.alert('Нет прав', 'Только владелец может выставить NFT на продажу.');
      return;
    }
    Alert.prompt
      ? Alert.prompt(
          'Выставить на продажу',
          `Введите цену в VSD (текущая: ${item.priceVsd})`,
          (value) => {
            const price = parseInt(value, 10);
            if (price && price > 0) {
              onAddNft && onAddNft({ ...item, priceVsd: price, forSale: true });
              Alert.alert('Готово', `${item.title} выставлен за ⭐ ${price} VSD`);
            }
          },
          'plain-text',
          String(item.priceVsd)
        )
      : (() => {
          const newPrice = item.priceVsd;
          onAddNft && onAddNft({ ...item, priceVsd: newPrice, forSale: true });
          Alert.alert('Готово', `${item.title} выставлен на продажу`);
        })();
  };

  const handleRemoveFromSale = (item) => {
    if (item.owner !== currentUser) {
      Alert.alert('Нет прав', 'Только владелец может снять NFT с продажи.');
      return;
    }
    onAddNft && onAddNft({ ...item, forSale: false });
    Alert.alert('Готово', `${item.title} снят с продажи`);
  };

  const handleOpenNft = (item) => {
    setSelectedNft(item);
    setDetailVisible(true);
  };

  const handleReleaseNft = () => {
    const priceNum = parseInt(nftPrice, 10);
    if (!nftTitle.trim() || !priceNum) {
      Alert.alert('Ошибка', 'Введите название и цену в VSD');
      return;
    }
    if (nftIsGift && currentUser !== '@vest_creator') {
      Alert.alert('Нет прав', 'Только создатель Vest может выпускать подарки.');
      return;
    }
    onAddNft({
      id: Date.now().toString(),
      title: nftTitle,
      emoji: nftEmoji,
      animation: nftAnimation,
      priceVsd: priceNum,
      supply: nftIsGift ? '1 / 100' : '1 / 50',
      desc: nftIsGift ? 'Подарок от Vest' : 'Эксклюзивный NFT',
      isGift: nftIsGift,
      forSale: true,
      creator: currentUser,
      owner: currentUser,
    });
    setNftTitle('');
    setNftPrice('');
    setNftEmoji('🎁');
    setNftAnimation('pulse');
    setNftIsGift(true);
    setNftModal(false);
    setProfileTab('shop');
    setNftFilter(nftIsGift ? 'gifts' : 'nfts');
  };

  // Фильтрация NFT
  const filteredNfts = (() => {
    if (nftFilter === 'gifts') return nfts.filter((n) => n.isGift);
    if (nftFilter === 'nfts') return nfts.filter((n) => !n.isGift);
    if (nftFilter === 'mine') return nfts.filter((n) => n.owner === currentUser);
    if (nftFilter === 'forsale') return nfts.filter((n) => n.forSale);
    return nfts;
  })();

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
          <Text style={{ fontSize: 16 }}>{isPrivateAccount ? '🔒' : '@'}</Text>
          <Text style={[styles.title, { color: theme.text }]}>{userHandle.replace('@', '')}</Text>
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={() => setTopupModal(true)} style={[styles.vsdPill, { backgroundColor: '#F59E0B' }]}>
            <Text style={{ fontSize: 13 }}>⭐</Text>
            <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 13 }}>{vsdBalance} VSD</Text>
            <Text style={{ color: '#FFF', fontSize: 14, fontWeight: '700' }}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => setSettingsOpen(true)}>
            <Text style={{ fontSize: 17 }}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero профиля */}
      <View style={[styles.hero, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.avatarRing, { borderColor: theme.primary }]}>
          <View style={[styles.avatarInner, { backgroundColor: theme.primary, borderColor: theme.surface }]}>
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
            <Text style={{ fontSize: 15 }}>✏️</Text>
            <Text style={{ color: theme.text, fontWeight: '600', marginLeft: 4 }}>Изменить</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.gradientBtn, { backgroundColor: theme.primary, flex: 1 }]} onPress={() => setNftModal(true)}>
            <Text style={{ fontSize: 15, color: '#FFF' }}>+</Text>
            <Text style={{ color: '#FFF', fontWeight: '800', marginLeft: 4 }}>Создать NFT</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Табы профиля */}
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 14, marginBottom: 12 }}>
        {[
          { k: 'shop', l: 'NFT Маркет', icon: '🛒' },
          { k: 'posts', l: 'Посты', icon: '▦' },
        ].map((t) => (
          <TouchableOpacity
            key={t.k}
            onPress={() => setProfileTab(t.k)}
            style={[styles.tabPill, { backgroundColor: profileTab === t.k ? theme.primary : theme.card }]}
          >
            <Text style={{ fontSize: 13 }}>{t.icon}</Text>
            <Text style={{ color: profileTab === t.k ? '#FFF' : theme.text, fontWeight: '700', fontSize: 13 }}>{t.l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {profileTab === 'shop' ? (
        <View>
          {/* Фильтры маркета */}
          <View style={{ flexDirection: 'row', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
            {[
              { k: 'gifts', l: '🎁 Подарки' },
              { k: 'nfts', l: '🎨 NFT' },
              { k: 'mine', l: '👤 Мои' },
              { k: 'forsale', l: '📤 На продаже' },
            ].map((f) => (
              <TouchableOpacity
                key={f.k}
                onPress={() => setNftFilter(f.k)}
                style={[styles.filterPill, { backgroundColor: nftFilter === f.k ? theme.primary : theme.card }]}
              >
                <Text style={{ color: nftFilter === f.k ? '#FFF' : theme.text, fontWeight: '700', fontSize: 12 }}>{f.l}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Сетка NFT */}
          {filteredNfts.length === 0 ? (
            <View style={{ alignItems: 'center', padding: 30 }}>
              <Text style={{ color: theme.textSec, fontSize: 14 }}>Здесь пока пусто</Text>
            </View>
          ) : (
            <View style={styles.grid}>
              {filteredNfts.map((n) => (
                <NftCard
                  key={n.id}
                  item={n}
                  theme={theme}
                  currentUser={currentUser}
                  onOpen={handleOpenNft}
                  onBuy={handleBuyNft}
                />
              ))}
            </View>
          )}
        </View>
      ) : (
        posts.map((p) => (
          <View key={p.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <Text style={{ fontSize: 13 }}>{p.type === 'Видео' ? '🎬' : '🖼'}</Text>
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
                <Text style={{ fontSize: 22, color: theme.textSec }}>✕</Text>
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
                  <Text style={{ color: theme.textSec, fontSize: 18 }}>›</Text>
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
                <Text style={{ fontSize: 22, color: theme.textSec }}>✕</Text>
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
                  <Text style={{ fontSize: 16 }}>⭐</Text>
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

      {/* Создание NFT */}
      <Modal visible={nftModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <ScrollView style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border, maxHeight: '85%' }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Создать NFT</Text>
              <TouchableOpacity onPress={() => setNftModal(false)}>
                <Text style={{ fontSize: 22, color: theme.textSec }}>✕</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              value={nftTitle}
              onChangeText={setNftTitle}
              placeholder="Название NFT"
              placeholderTextColor={theme.textSec}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />
            <TextInput
              value={nftPrice}
              onChangeText={setNftPrice}
              keyboardType="number-pad"
              placeholder="Цена в VSD (500)"
              placeholderTextColor={theme.textSec}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />

            {/* Выбор эмодзи */}
            <Text style={{ color: theme.textSec, fontSize: 12, fontWeight: '700', marginBottom: 6 }}>ЭМОДЗИ</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {EMOJI_CHOICES.map((em) => (
                <TouchableOpacity
                  key={em}
                  onPress={() => setNftEmoji(em)}
                  style={{
                    width: 42, height: 42, borderRadius: 12,
                    justifyContent: 'center', alignItems: 'center',
                    backgroundColor: nftEmoji === em ? theme.primary : theme.card,
                  }}
                >
                  <Text style={{ fontSize: 22 }}>{em}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Выбор анимации */}
            <Text style={{ color: theme.textSec, fontSize: 12, fontWeight: '700', marginBottom: 6 }}>АНИМАЦИЯ</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {ANIMATION_CHOICES.map((anim) => (
                <TouchableOpacity
                  key={anim}
                  onPress={() => setNftAnimation(anim)}
                  style={{
                    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
                    backgroundColor: nftAnimation === anim ? theme.primary : theme.card,
                  }}
                >
                  <Text style={{ color: nftAnimation === anim ? '#FFF' : theme.text, fontWeight: '700', fontSize: 12 }}>
                    {anim}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Подарок? */}
            <TouchableOpacity
              onPress={() => setNftIsGift((v) => !v)}
              style={{
                flexDirection: 'row', alignItems: 'center', gap: 8,
                padding: 12, borderRadius: 12, marginBottom: 14,
                backgroundColor: nftIsGift ? '#F59E0B22' : theme.card,
                borderWidth: 1, borderColor: nftIsGift ? '#F59E0B' : theme.border,
              }}
            >
              <Text style={{ fontSize: 20 }}>{nftIsGift ? '✅' : '⬜'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>Сделать подарком</Text>
                <Text style={{ color: theme.textSec, fontSize: 11 }}>Подарки может создавать только создатель Vest</Text>
              </View>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.outlineBtn, { flex: 1, borderColor: theme.border }]} onPress={() => setNftModal(false)}>
                <Text style={{ color: theme.text }}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.gradientBtn, { backgroundColor: theme.primary, flex: 1 }]} onPress={handleReleaseNft}>
                <Text style={{ color: '#FFF', fontWeight: '800' }}>Создать</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Редактирование профиля */}
      <Modal visible={editModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Редактировать</Text>
              <TouchableOpacity onPress={() => setEditModal(false)}>
                <Text style={{ fontSize: 22, color: theme.textSec }}>✕</Text>
              </TouchableOpacity>
            </View>
            <TextInput value={userName} onChangeText={setUserName} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <TextInput value={userBio} onChangeText={setUserBio} style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]} />
            <TouchableOpacity style={[styles.gradientBtn, { backgroundColor: theme.primary }]} onPress={() => setEditModal(false)}>
              <Text style={{ color: '#FFF', fontWeight: '800' }}>Сохранить</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <NftDetailModal
        visible={detailVisible}
        item={selectedNft}
        theme={theme}
        currentUser={currentUser}
        onClose={() => setDetailVisible(false)}
        onBuy={handleBuyNft}
        onListForSale={handleListForSale}
        onRemoveFromSale={handleRemoveFromSale}
      />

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
  avatarRing: { width: 90, height: 90, borderRadius: 45, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  avatarInner: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: '900' },
  name: { fontSize: 22, fontWeight: '900' },
  bio: { fontSize: 13, textAlign: 'center', marginTop: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginVertical: 16 },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '900' },
  tabPill: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, paddingVertical: 10, borderRadius: 12, justifyContent: 'center' },
  filterPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14 },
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
