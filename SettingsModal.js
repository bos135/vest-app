import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Switch, TextInput, Alert, StyleSheet } from 'react-native';

const PREMIUM_USERNAMES = [
  { handle: '@vest', price: '50 TON (15 000 руб)' },
  { handle: '@ceo', price: '30 TON (9 000 руб)' },
  { handle: '@king', price: '25 TON (7 500 руб)' },
  { handle: '@vip', price: '20 TON (6 000 руб)' },
  { handle: '@top', price: '15 TON (4 500 руб)' },
];

export default function SettingsModal({ theme, isDark, setIsDark, phone, userHandle, setUserHandle, onClose, onLogout }) {
  const [section, setSection] = useState('main');
  const [customHandle, setCustomHandle] = useState(userHandle);
  const [hidePhone, setHidePhone] = useState(true);
  const [hideOnline, setHideOnline] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const saveCustomUsername = () => {
    let clean = customHandle.trim().toLowerCase();
    if (!clean.startsWith('@')) clean = '@' + clean;
    if (clean.length < 5) {
      Alert.alert('Короткий юз', 'Юзы короче 4 символов (например @vip, @ceo) доступны только в разделе Платных юзов.');
      return;
    }
    setUserHandle(clean);
    Alert.alert('Готово', `Ваш юзернейм изменен на ${clean}`);
    setSection('main');
  };

  if (section === 'username') {
    return (
      <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ paddingBottom: 110 }}>
        <View style={styles.rowBetween}>
          <TouchableOpacity onPress={() => setSection('main')}>
            <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 16 }}>Назад</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>Юзернейм</Text>
          <View style={{ width: 45 }} />
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 8 }]}>Обычный юзернейм (Бесплатно)</Text>
          <TextInput
            value={customHandle}
            onChangeText={setCustomHandle}
            autoCapitalize="none"
            placeholder="@ваш_юз"
            placeholderTextColor={theme.textSec}
            style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          />
          <TouchableOpacity style={[styles.btn, { backgroundColor: theme.primary }]} onPress={saveCustomUsername}>
            <Text style={{ color: '#FFF', fontWeight: '700' }}>Сохранить юзернейм</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.secTitle, { color: '#F59E0B' }]}>Эксклюзивные платные юзы (Fragment Style)</Text>
        {PREMIUM_USERNAMES.map((u) => (
          <View key={u.handle} style={[styles.card, { backgroundColor: theme.surface, borderColor: '#F59E0B' }]}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={{ color: theme.text, fontWeight: '900', fontSize: 18 }}>{u.handle}</Text>
                <Text style={{ color: '#F59E0B', fontWeight: '700', fontSize: 13 }}>{u.price}</Text>
              </View>
              <TouchableOpacity
                style={[styles.buyPill, { backgroundColor: userHandle === u.handle ? '#10B981' : '#F59E0B' }]}
                onPress={() => {
                  setUserHandle(u.handle);
                  Alert.alert('Поздравляем!', `Редкий юз ${u.handle} куплен и привязан к вашему профилю!`);
                }}
              >
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13 }}>
                  {userHandle === u.handle ? 'Ваш юз' : 'Купить'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    );
  }

  if (section === 'privacy') {
    return (
      <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ paddingBottom: 110 }}>
        <View style={styles.rowBetween}>
          <TouchableOpacity onPress={() => setSection('main')}>
            <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 16 }}>Назад</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>Конфиденциальность</Text>
          <View style={{ width: 45 }} />
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={[styles.rowBetween, { marginBottom: 14 }]}>
            <Text style={{ color: theme.text, fontWeight: '600' }}>Скрыть номер телефона</Text>
            <Switch value={hidePhone} onValueChange={setHidePhone} trackColor={{ true: theme.primary }} />
          </View>
          <View style={styles.rowBetween}>
            <Text style={{ color: theme.text, fontWeight: '600' }}>Скрыть время захода (Был недавно)</Text>
            <Switch value={hideOnline} onValueChange={setHideOnline} trackColor={{ true: theme.primary }} />
          </View>
        </View>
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
        <Text style={{ color: theme.textSec, fontSize: 12 }}>АККАУНТ</Text>
        <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16, marginTop: 6 }}>{phone}</Text>
        <TouchableOpacity style={[styles.menuRow, { borderTopColor: theme.border }]} onPress={() => setSection('username')}>
          <Text style={{ color: theme.text, fontWeight: '600' }}>Имя пользователя (Юз)</Text>
          <Text style={{ color: theme.primary, fontWeight: '700' }}>{userHandle} ›</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={{ color: theme.textSec, fontSize: 12, marginBottom: 8 }}>ОФОРМЛЕНИЕ</Text>
        <View style={styles.rowBetween}>
          <Text style={{ color: theme.text, fontWeight: '600' }}>{isDark ? 'Черная тема' : 'Белая тема'}</Text>
          <Switch value={isDark} onValueChange={setIsDark} trackColor={{ true: theme.primary }} />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={{ color: theme.textSec, fontSize: 12, marginBottom: 6 }}>НАСТРОЙКИ КАК В TELEGRAM</Text>
        <TouchableOpacity style={styles.menuRowNoBorder} onPress={() => setSection('privacy')}>
          <Text style={{ color: theme.text, fontWeight: '600' }}>Конфиденциальность и безопасность</Text>
          <Text style={{ color: theme.textSec }}>›</Text>
        </TouchableOpacity>
        <View style={[styles.menuRow, { borderTopColor: theme.border }]}>
          <Text style={{ color: theme.text, fontWeight: '600' }}>Уведомления и звуки</Text>
          <Switch value={pushEnabled} onValueChange={setPushEnabled} trackColor={{ true: theme.primary }} />
        </View>
        <View style={[styles.menuRow, { borderTopColor: theme.border }]}>
          <Text style={{ color: theme.text, fontWeight: '600' }}>Звук сообщений</Text>
          <Switch value={soundEnabled} onValueChange={setSoundEnabled} trackColor={{ true: theme.primary }} />
        </View>
        <TouchableOpacity
          style={[styles.menuRow, { borderTopColor: theme.border }]}
          onPress={() => Alert.alert('Память очищена', 'Кэш видео и фото очищен (освобождено 42 МБ).')}
        >
          <Text style={{ color: theme.text, fontWeight: '600' }}>Данные и память (Очистить кэш)</Text>
          <Text style={{ color: theme.primary, fontWeight: '600' }}>42 МБ ›</Text>
        </TouchableOpacity>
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
  cardTitle: { fontSize: 16, fontWeight: '700' },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  btn: { padding: 14, borderRadius: 12, alignItems: 'center' },
  buyPill: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  menuRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, marginTop: 12, borderTopWidth: 1 },
  menuRowNoBorder: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  logoutBtn: { padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#EF4444', alignItems: 'center' },
});
              
