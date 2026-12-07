import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Switch, TextInput, Alert, StyleSheet } from 'react-native';

const PREMIUM_USERNAMES = [
  { handle: '@vest', priceVsd: 5000, tag: 'ЛЕГЕНДАРНЫЙ' },
  { handle: '@ceo', priceVsd: 3000, tag: 'РЕДКИЙ' },
  { handle: '@king', priceVsd: 2500, tag: 'VIP' },
  { handle: '@vip', priceVsd: 2000, tag: 'VIP' },
  { handle: '@top', priceVsd: 1500, tag: 'ТОП' },
];

export default function SettingsModal({
  theme, isDark, setIsDark, phone, userHandle, setUserHandle,
  vsdBalance, setVsdBalance, isPrivateAccount, setIsPrivateAccount,
  hideFollowingList, setHideFollowingList, onOpenTopup, onClose, onLogout
}) {
  const [section, setSection] = useState('main');
  const [customHandle, setCustomHandle] = useState(userHandle);
  const [ownedUsernames, setOwnedUsernames] = useState(['@vest_creator']);
  const [hidePhone, setHidePhone] = useState(true);
  const [hideOnline, setHideOnline] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);

  const saveCustomUsername = () => {
    let clean = customHandle.trim().toLowerCase();
    if (!clean.startsWith('@')) clean = '@' + clean;
    if (clean.length < 6) {
      Alert.alert('Короткий юз', 'Бесплатный юзернейм должен быть от 5 символов.');
      return;
    }
    setUserHandle(clean);
    Alert.alert('Готово', `Ваш активный юзернейм: ${clean}`);
    setSection('main');
  };

  const buyPremiumUsername = (item) => {
    if (ownedUsernames.includes(item.handle)) {
      setUserHandle(item.handle);
      Alert.alert('Юз активирован', `Теперь ваш основной юзернейм: ${item.handle}`);
      return;
    }
    if (vsdBalance < item.priceVsd) {
      Alert.alert('Недостаточно VSD', `Нужно ${item.priceVsd} VSD.`);
      onOpenTopup();
      return;
    }
    setVsdBalance(vsdBalance - item.priceVsd);
    setOwnedUsernames([item.handle, ...ownedUsernames]);
    setUserHandle(item.handle);
    Alert.alert('Поздравляем!', `Юзернейм ${item.handle} куплен за ${item.priceVsd} VSD!`);
  };

  if (section === 'username') {
    return (
      <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ paddingBottom: 110 }}>
        <View style={styles.rowBetween}>
          <TouchableOpacity onPress={() => setSection('main')}>
            <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 16 }}>Назад</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>Биржа юзов</Text>
          <TouchableOpacity onPress={onOpenTopup}>
            <Text style={{ color: '#F59E0B', fontWeight: '800' }}>{vsdBalance} VSD +</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 8 }]}>Сменить обычный юз (Бесплатно)</Text>
          <TextInput
            value={customHandle}
            onChangeText={setCustomHandle}
            autoCapitalize="none"
            placeholder="@ваш_длинный_юз"
            placeholderTextColor={theme.textSec}
            style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          />
          <TouchableOpacity style={[styles.btn, { backgroundColor: theme.primary }]} onPress={saveCustomUsername}>
            <Text style={{ color: '#FFF', fontWeight: '700' }}>Сохранить юзернейм</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.secTitle, { color: '#F59E0B' }]}>Коллекционные юзернеймы за VSD</Text>
        {PREMIUM_USERNAMES.map((u) => {
          const isOwned = ownedUsernames.includes(u.handle);
          const isActive = userHandle === u.handle;
          return (
            <View key={u.handle} style={[styles.card, { backgroundColor: theme.surface, borderColor: isActive ? '#10B981' : '#F59E0B' }]}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={{ color: theme.text, fontWeight: '900', fontSize: 18 }}>{u.handle}</Text>
                  <Text style={{ color: '#F59E0B', fontWeight: '700', fontSize: 13 }}>{isOwned ? 'Куплено' : `${u.priceVsd} VSD`}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.buyPill, { backgroundColor: isActive ? '#10B981' : isOwned ? theme.primary : '#F59E0B' }]}
                  onPress={() => buyPremiumUsername(u)}
                >
                  <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13 }}>{isActive ? 'Активен ✓' : isOwned ? 'Надеть' : 'Купить'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
    );
  }

  return (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ paddingBottom: 110 }}>
      <View style={styles.rowBetween}>
        <TouchableOpacity onPress={onClose}>
          <Text style={{ color: theme.primary, fontSize: 16, fontWeight: '700' }}>Назад</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Настройки Vest</Text>
        <View style={{ width: 45 }} />
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={{ color: theme.textSec, fontSize: 12 }}>АККАУНТ И ЮЗЕРНЕЙМ</Text>
        <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16, marginTop: 6 }}>{phone}</Text>
        <TouchableOpacity style={[styles.menuRow, { borderTopColor: theme.border }]} onPress={() => setSection('username')}>
          <Text style={{ color: theme.text, fontWeight: '600' }}>Купить или сменить юз</Text>
          <Text style={{ color: '#F59E0B', fontWeight: '800' }}>{userHandle} ›</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={{ color: theme.textSec, fontSize: 12, marginBottom: 6 }}>ПРИВАТНОСТЬ ПРОФИЛЯ</Text>
        <View style={styles.menuRowNoBorder}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={{ color: theme.text, fontWeight: '700' }}>🔒 Закрытый профиль</Text>
            <Text style={{ color: theme.textSec, fontSize: 12 }}>Публикации и NFT видят только ваши подписчики</Text>
          </View>
          <Switch value={isPrivateAccount} onValueChange={setIsPrivateAccount} trackColor={{ true: theme.primary }} />
        </View>

        <View style={[styles.menuRow, { borderTopColor: theme.border }]}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={{ color: theme.text, fontWeight: '700' }}>🙈 Скрыть мои подписки</Text>
            <Text style={{ color: theme.textSec, fontSize: 12 }}>Другие не смогут открыть список, на кого вы подписаны</Text>
          </View>
          <Switch value={hideFollowingList} onValueChange={setHideFollowingList} trackColor={{ true: theme.primary }} />
        </View>

        <View style={[styles.menuRow, { borderTopColor: theme.border }]}>
          <Text style={{ color: theme.text, fontWeight: '600' }}>Скрыть номер телефона</Text>
          <Switch value={hidePhone} onValueChange={setHidePhone} trackColor={{ true: theme.primary }} />
        </View>
        <View style={[styles.menuRow, { borderTopColor: theme.border }]}>
          <Text style={{ color: theme.text, fontWeight: '600' }}>Скрыть время захода</Text>
          <Switch value={hideOnline} onValueChange={setHideOnline} trackColor={{ true: theme.primary }} />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={{ color: theme.textSec, fontSize: 12, marginBottom: 8 }}>ОФОРМЛЕНИЕ И УВЕДОМЛЕНИЯ</Text>
        <View style={styles.menuRowNoBorder}>
          <Text style={{ color: theme.text, fontWeight: '600' }}>{isDark ? 'Черная тема' : 'Белая тема'}</Text>
          <Switch value={isDark} onValueChange={setIsDark} trackColor={{ true: theme.primary }} />
        </View>
        <View style={[styles.menuRow, { borderTopColor: theme.border }]}>
          <Text style={{ color: theme.text, fontWeight: '600' }}>Push-уведомления</Text>
          <Switch value={pushEnabled} onValueChange={setPushEnabled} trackColor={{ true: theme.primary }} />
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
        <Text style={{ color: '#EF4444', fontWeight: '700' }}>Выйти из аккаунта</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 12 },
  secTitle: { fontSize: 14, fontWeight: '800', marginBottom: 10, marginTop: 6 },
  card: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  input: { borderWidth: 1, borderRadius: 12, padding: 11, marginBottom: 10 },
  btn: { padding: 13, borderRadius: 12, alignItems: 'center' },
  buyPill: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  menuRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, marginTop: 12, borderTopWidth: 1 },
  menuRowNoBorder: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  logoutBtn: { padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#EF4444', alignItems: 'center' },
});
                                       
