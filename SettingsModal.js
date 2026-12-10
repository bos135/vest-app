import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert, StyleSheet } from 'react-native';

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

  // ===== ОБЩАЯ ШАПКА =====
  const ScreenHeader = ({ title }) => (
    <View style={{
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: 20, paddingTop: 54, paddingBottom: 16,
      borderBottomWidth: 0.5, borderBottomColor: theme.border,
    }}>
      <TouchableOpacity onPress={() => section === 'main' ? onClose() : setSection('main')} hitSlop={10}>
        <Text style={{ color: theme.primary, fontWeight: '600', fontSize: 16 }}>‹ Назад</Text>
      </TouchableOpacity>
      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 17 }}>{title}</Text>
      <View style={{ width: 70 }} />
    </View>
  );

  // ===== СТРОКА С `›` =====
  const SettingsRow = ({ icon, title, subtitle, onPress, danger }) => (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.6}
      style={{
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: 14, paddingHorizontal: 20, gap: 14,
        borderBottomWidth: 0.5, borderBottomColor: theme.border,
      }}
    >
      <Text style={{ fontSize: 18, width: 24 }}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ color: danger ? theme.danger : theme.text, fontWeight: '600', fontSize: 15 }}>{title}</Text>
        {subtitle ? (
          <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 2 }}>{subtitle}</Text>
        ) : null}
      </View>
      <Text style={{ color: theme.textSec, fontSize: 18, fontWeight: '300' }}>›</Text>
    </TouchableOpacity>
  );

  // ===== СЕКЦИЯ =====
  const Section = ({ title, children }) => (
    <View style={{ marginTop: 20 }}>
      <Text style={{
        color: theme.textSec, fontWeight: '700', fontSize: 11,
        letterSpacing: 1.2, textTransform: 'uppercase',
        paddingHorizontal: 20, marginBottom: 8,
      }}>
        {title}
      </Text>
      <View style={{ borderTopWidth: 0.5, borderTopColor: theme.border }}>
        {children}
      </View>
    </View>
  );

  // ===== ГЛАВНЫЙ ЭКРАН НАСТРОЕК =====
  if (section === 'main') {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ paddingBottom: 60 }}>
        <ScreenHeader title="Настройки" />

        <Section title="Аккаунт">
          <SettingsRow
            icon="👤"
            title={userHandle}
            subtitle={phone}
            onPress={() => setSection('username')}
          />
          <SettingsRow
            icon="⭐"
            title="Баланс VSD"
            subtitle={`${vsdBalance} VSD`}
            onPress={onOpenTopup}
          />
        </Section>

        <Section title="Приватность">
          <SettingsRow
            icon="🔒"
            title="Приватность профиля"
            subtitle={isPrivateAccount ? 'Закрытый' : 'Открытый'}
            onPress={() => setSection('privacy')}
          />
          <SettingsRow
            icon="🙈"
            title="Подписки"
            subtitle={hideFollowingList ? 'Скрыты' : 'Видны всем'}
            onPress={() => setSection('privacy')}
          />
        </Section>

        <Section title="Оформление">
          <SettingsRow
            icon={isDark ? '🌙' : '☀️'}
            title="Тема"
            subtitle={isDark ? 'Тёмная' : 'Светлая'}
            onPress={() => setIsDark(!isDark)}
          />
        </Section>

        <Section title="Уведомления">
          <SettingsRow
            icon="🔔"
            title="Push-уведомления"
            subtitle={pushEnabled ? 'Включены' : 'Выключены'}
            onPress={() => setPushEnabled(!pushEnabled)}
          />
        </Section>

        <Section title="Помощь">
          <SettingsRow
            icon="ℹ️"
            title="О приложении"
            subtitle="Vest v1.0"
            onPress={() => Alert.alert('О приложении', 'Vest — соцсеть, мессенджер и NFT-маркет в одном приложении.')}
          />
          <SettingsRow
            icon="📄"
            title="Условия и политика"
            onPress={() => Alert.alert('Условия', 'Тут будет текст условий и политики конфиденциальности.')}
          />
        </Section>

        <TouchableOpacity
          onPress={onLogout}
          style={{
            marginTop: 28, marginHorizontal: 20,
            paddingVertical: 14, borderRadius: 12,
            borderWidth: 1, borderColor: theme.danger,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: theme.danger, fontWeight: '700', fontSize: 14 }}>Выйти из аккаунта</Text>
        </TouchableOpacity>
      </ScrollView>
    );
}
  // ===== ПОДЭКРАН: ПРИВАТНОСТЬ =====
  if (section === 'privacy') {
    const ToggleRow = ({ icon, title, subtitle, value, onToggle }) => (
      <TouchableOpacity
        onPress={onToggle}
        activeOpacity={0.6}
        style={{
          flexDirection: 'row', alignItems: 'center',
          paddingVertical: 14, paddingHorizontal: 20, gap: 14,
          borderBottomWidth: 0.5, borderBottomColor: theme.border,
        }}
      >
        <Text style={{ fontSize: 18, width: 24 }}>{icon}</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15 }}>{title}</Text>
          {subtitle ? (
            <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 2 }}>{subtitle}</Text>
          ) : null}
        </View>
        <View style={{
          width: 22, height: 22, borderRadius: 11,
          borderWidth: 1.5,
          borderColor: value ? theme.primary : theme.muted,
          backgroundColor: value ? theme.primary : 'transparent',
          justifyContent: 'center', alignItems: 'center',
        }}>
          {value ? <Text style={{ color: theme.bg, fontSize: 12, fontWeight: '900' }}>✓</Text> : null}
        </View>
      </TouchableOpacity>
    );

    return (
      <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ paddingBottom: 60 }}>
        <ScreenHeader title="Приватность" />

        <Section title="Профиль">
          <ToggleRow
            icon="🔒"
            title="Закрытый профиль"
            subtitle="Публикации и NFT видят только подписчики"
            value={isPrivateAccount}
            onToggle={() => setIsPrivateAccount(!isPrivateAccount)}
          />
          <ToggleRow
            icon="🙈"
            title="Скрыть подписки"
            subtitle="Другие не смогут открыть список подписок"
            value={hideFollowingList}
            onToggle={() => setHideFollowingList(!hideFollowingList)}
          />
        </Section>

        <Section title="Личные данные">
          <ToggleRow
            icon="📱"
            title="Скрыть номер телефона"
            subtitle="Номер не будет виден в профиле"
            value={hidePhone}
            onToggle={() => setHidePhone(!hidePhone)}
          />
          <ToggleRow
            icon="🕐"
            title="Скрыть время захода"
            subtitle="Никто не увидит, когда вы в сети"
            value={hideOnline}
            onToggle={() => setHideOnline(!hideOnline)}
          />
        </Section>

        <Text style={{
          color: theme.textSec, fontSize: 12, textAlign: 'center',
          marginTop: 24, paddingHorizontal: 30, lineHeight: 18,
        }}>
          Изменения применяются сразу.
        </Text>
      </ScrollView>
    );
  }

  // ===== ПОДЭКРАН: ЮЗЕРНЕЙМ =====
  if (section === 'username') {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ paddingBottom: 60 }}>
        <ScreenHeader title="Юзернейм" />

        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
          <Text style={{
            color: theme.textSec, fontWeight: '700', fontSize: 11,
            letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10,
          }}>
            Сменить юзернейм
          </Text>

          <View style={{
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: theme.card,
            borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
            marginBottom: 12,
          }}>
            <Text style={{ color: theme.textSec, fontSize: 15, marginRight: 4 }}>@</Text>
            <TextInput
              value={customHandle.replace('@', '')}
              onChangeText={(v) => setCustomHandle('@' + v)}
              autoCapitalize="none"
              placeholder="ваш_юзернейм"
              placeholderTextColor={theme.textSec}
              style={{ flex: 1, color: theme.text, fontSize: 15, paddingVertical: 0 }}
            />
          </View>

          <TouchableOpacity
            onPress={saveCustomUsername}
            style={{
              paddingVertical: 14, borderRadius: 12,
              backgroundColor: theme.primary, alignItems: 'center',
            }}
          >
            <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }}>Сохранить</Text>
          </TouchableOpacity>
        </View>

        <Text style={{
          color: theme.textSec, fontWeight: '700', fontSize: 11,
          letterSpacing: 1.2, textTransform: 'uppercase',
          marginTop: 28, marginBottom: 10, paddingHorizontal: 20,
        }}>
          Коллекционные юзернеймы
        </Text>

        {PREMIUM_USERNAMES.map((u) => {
          const isOwned = ownedUsernames.includes(u.handle);
          const isActive = userHandle === u.handle;
          return (
            <TouchableOpacity
              key={u.handle}
              onPress={() => buyPremiumUsername(u)}
              activeOpacity={0.7}
              style={{
                flexDirection: 'row', alignItems: 'center',
                paddingVertical: 14, paddingHorizontal: 20, gap: 14,
                borderBottomWidth: 0.5, borderBottomColor: theme.border,
              }}
            >
              <View style={{
                width: 36, height: 36, borderRadius: 10,
                backgroundColor: theme.card,
                justifyContent: 'center', alignItems: 'center',
              }}>
                <Text style={{ fontSize: 16 }}>⭐</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>{u.handle}</Text>
                <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 2 }}>
                  {isActive ? 'Активен' : isOwned ? 'Куплено' : `${u.priceVsd} VSD`}
                </Text>
              </View>
              <View style={{
                paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10,
                backgroundColor: isActive ? theme.success : isOwned ? theme.primary : '#F59E0B',
              }}>
                <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12 }}>
                  {isActive ? 'Активен ✓' : isOwned ? 'Надеть' : 'Купить'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={{
          marginHorizontal: 20, marginTop: 24,
          padding: 14, borderRadius: 12,
          backgroundColor: theme.card,
        }}>
          <Text style={{ color: theme.textSec, fontSize: 12, lineHeight: 18 }}>
            💡 Коллекционные юзернеймы — это уникальные адреса, которые можно купить за VSD. После покупки они остаются у вас навсегда.
          </Text>
        </View>
      </ScrollView>
    );
  }

  return null;
}

const styles = StyleSheet.create({});
