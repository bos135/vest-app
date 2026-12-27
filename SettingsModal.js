import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert, StyleSheet, Modal } from 'react-native';
import PrivacyPolicyScreen from './PrivacyPolicyScreen';
import {
  IconBack, IconProfile, IconSettings, IconBell, IconCheck,
  IconLock, IconEyeOff, IconPhone, IconClock, IconInfo, IconDocument,
  IconMoon, IconSun, IconClose, IconTrash,
} from './Icons';

export default function SettingsModal({
  theme, isDark, setIsDark, phone, userHandle, setUserHandle,
  isPrivateAccount, setIsPrivateAccount,
  hideFollowingList, setHideFollowingList, onClose, onLogout,
  onDeleteAccount,
  blockedUsers = [], onUnblockUser, reports = [],
  lang = 'ru', setLang,
}) {
  const [section, setSection] = useState('main');
  const [policyOpen, setPolicyOpen] = useState(false);
  const [customHandle, setCustomHandle] = useState(userHandle);
  const [hidePhone, setHidePhone] = useState(true);
  const [hideOnline, setHideOnline] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);

  const saveCustomUsername = () => {
    let clean = customHandle.trim().toLowerCase();
    if (!clean.startsWith('@')) clean = '@' + clean;
    if (clean.length < 6) {
      Alert.alert('Короткий юз', 'Юзернейм должен быть от 5 символов.');
      return;
    }
    setUserHandle(clean);
    Alert.alert('Готово', `Ваш юзернейм: ${clean}`);
    setSection('main');
  };

  const ScreenHeader = ({ title }) => (
    <View style={{
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: 20, paddingTop: 54, paddingBottom: 16,
      borderBottomWidth: 0.5, borderBottomColor: theme.border,
    }}>
      <TouchableOpacity onPress={() => section === 'main' ? onClose() : setSection('main')} hitSlop={10}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <IconBack size={18} color={theme.primary} />
          <Text style={{ color: theme.primary, fontWeight: '600', fontSize: 16 }}>Назад</Text>
        </View>
      </TouchableOpacity>
      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 17 }}>{title}</Text>
      <View style={{ width: 70 }} />
    </View>
  );

  const SettingsRow = ({ icon, title, subtitle, onPress, danger, rightText }) => (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.6}
      style={{
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: 14, paddingHorizontal: 20, gap: 14,
        borderBottomWidth: 0.5, borderBottomColor: theme.border,
      }}
    >
      <View style={{ width: 24, alignItems: 'center' }}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: danger ? theme.danger : theme.text, fontWeight: '600', fontSize: 15 }}>{title}</Text>
        {subtitle ? (
          <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 2 }}>{subtitle}</Text>
        ) : null}
      </View>
      {rightText ? (
        <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>{rightText}</Text>
      ) : (
        <Text style={{ color: theme.textSec, fontSize: 18, fontWeight: '300' }}>›</Text>
      )}
    </TouchableOpacity>
  );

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

  if (policyOpen) {
    return <PrivacyPolicyScreen onClose={() => setPolicyOpen(false)} theme={theme} />;
  }

  if (section === 'main') {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 60 }}>
          <ScreenHeader title="Настройки" />

          <Section title="Аккаунт">
            <SettingsRow
              icon={<IconProfile size={18} color={theme.text} />}
              title={userHandle}
              subtitle={phone}
              onPress={() => setSection('username')}
            />
          </Section>

          <Section title="Приватность">
            <SettingsRow
              icon={<IconLock size={18} color={theme.text} />}
              title="Приватность профиля"
              subtitle={isPrivateAccount ? 'Закрытый' : 'Открытый'}
              onPress={() => setSection('privacy')}
            />
            <SettingsRow
              icon={<IconEyeOff size={18} color={theme.text} />}
              title="Подписки"
              subtitle={hideFollowingList ? 'Скрыты' : 'Видны всем'}
              onPress={() => setSection('privacy')}
            />
          </Section>

          <Section title="Оформление">
            <SettingsRow
              icon={isDark
                ? <IconMoon size={18} color={theme.text} />
                : <IconSun size={18} color={theme.text} />
              }
              title="Тема"
              subtitle={isDark ? 'Тёмная' : 'Светлая'}
              onPress={() => setIsDark(!isDark)}
            />
          </Section>

          <Section title="Язык">
            <TouchableOpacity
              onPress={() => setLang && setLang('ru')}
              style={{
                flexDirection: 'row', alignItems: 'center',
                paddingVertical: 14, paddingHorizontal: 20, gap: 14,
                borderBottomWidth: 0.5, borderBottomColor: theme.border,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15, flex: 1 }}>Русский</Text>
              {lang === 'ru' ? <IconCheck size={16} color={theme.primary} /> : null}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setLang && setLang('en')}
              style={{
                flexDirection: 'row', alignItems: 'center',
                paddingVertical: 14, paddingHorizontal: 20, gap: 14,
                borderBottomWidth: 0.5, borderBottomColor: theme.border,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15, flex: 1 }}>English</Text>
              {lang === 'en' ? <IconCheck size={16} color={theme.primary} /> : null}
            </TouchableOpacity>
          </Section>

          <Section title="Уведомления">
            <SettingsRow
              icon={<IconBell size={18} color={theme.text} />}
              title="Push-уведомления"
              subtitle={pushEnabled ? 'Включены' : 'Выключены'}
              onPress={() => setPushEnabled(!pushEnabled)}
            />
          </Section>

          <Section title="Заблокированные">
            {blockedUsers.length === 0 ? (
              <Text style={{ color: theme.textSec, paddingHorizontal: 20, paddingVertical: 14, fontSize: 13 }}>
                Нет заблокированных пользователей
              </Text>
            ) : (
              blockedUsers.map((handle) => (
                <TouchableOpacity
                  key={handle}
                  onPress={() => onUnblockUser && onUnblockUser(handle)}
                  style={{
                    flexDirection: 'row', alignItems: 'center',
                    paddingVertical: 14, paddingHorizontal: 20, gap: 14,
                    borderBottomWidth: 0.5, borderBottomColor: theme.border,
                  }}
                >
                  <View style={{ width: 24, alignItems: 'center' }}>
                    <IconLock size={18} color={theme.text} />
                  </View>
                  <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15, flex: 1 }}>
                    @{handle}
                  </Text>
                  <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>Разблокировать</Text>
                </TouchableOpacity>
              ))
            )}
          </Section>

          <Section title="Жалобы">
            {reports.length === 0 ? (
              <Text style={{ color: theme.textSec, paddingHorizontal: 20, paddingVertical: 14, fontSize: 13 }}>
                Вы ещё не отправляли жалобы
              </Text>
            ) : (
              reports.map((r, idx) => (
                <View
                  key={`${r.itemId || idx}_${idx}`}
                  style={{
                    flexDirection: 'row', alignItems: 'center',
                    paddingVertical: 14, paddingHorizontal: 20, gap: 14,
                    borderBottomWidth: 0.5, borderBottomColor: theme.border,
                  }}
                >
                  <View style={{ width: 24, alignItems: 'center' }}>
                    <IconClose size={16} color={theme.danger} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.text, fontWeight: '600', fontSize: 14 }} numberOfLines={1}>
                      {r.title || 'Без названия'}
                    </Text>
                    <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 2 }}>
                      {r.type === 'post' ? 'Пост' : r.type === 'reel' ? 'Рилс' : 'Сообщение'} • @{r.author || '—'} • {r.reason}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </Section>

          <Section title="Помощь">
            <SettingsRow
              icon={<IconInfo size={18} color={theme.text} />}
              title="О приложении"
              subtitle="Vest v1.0"
              onPress={() => Alert.alert('О приложении', 'Vest — соцсеть и мессенджер в одном приложении.')}
            />
            <SettingsRow
              icon={<IconDocument size={18} color={theme.text} />}
              title="Политика конфиденциальности"
              subtitle="Редакция от 1 декабря 2026 г."
              onPress={() => setPolicyOpen(true)}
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

          <TouchableOpacity
            onPress={() => setDeleteModal(true)}
            style={{
              marginTop: 12, marginHorizontal: 20,
              paddingVertical: 14, borderRadius: 12,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 13 }}>Удалить аккаунт</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Красивая модалка удаления аккаунта */}
        <Modal
          visible={deleteModal}
          transparent
          animationType="fade"
          onRequestClose={() => setDeleteModal(false)}
        >
          <View style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.65)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 24,
          }}>
            <View style={{
              width: '100%',
              maxWidth: 380,
              backgroundColor: theme.surface,
              borderRadius: 24,
              padding: 24,
              borderWidth: 1,
              borderColor: theme.border,
              shadowColor: '#000',
              shadowOpacity: 0.4,
              shadowRadius: 24,
              shadowOffset: { width: 0, height: 12 },
              elevation: 16,
            }}>
              <View style={{
                width: 64, height: 64, borderRadius: 32,
                backgroundColor: 'rgba(255,59,92,0.12)',
                justifyContent: 'center', alignItems: 'center',
                alignSelf: 'center',
                marginBottom: 16,
              }}>
                <IconTrash size={28} color={theme.danger} />
              </View>

              <Text style={{
                color: theme.text,
                fontSize: 20,
                fontWeight: '900',
                textAlign: 'center',
                marginBottom: 8,
                letterSpacing: -0.3,
              }}>
                Удалить аккаунт?
              </Text>

              <Text style={{
                color: theme.textSec,
                fontSize: 14,
                lineHeight: 20,
                textAlign: 'center',
                marginBottom: 24,
              }}>
                Все ваши публикации, сообщения и настройки будут удалены без возможности восстановления.
              </Text>

              <TouchableOpacity
                onPress={() => {
                  setDeleteModal(false);
                  if (onDeleteAccount) onDeleteAccount();
                  if (onClose) onClose();
                }}
                activeOpacity={0.85}
                style={{
                  backgroundColor: theme.danger,
                  paddingVertical: 14,
                  borderRadius: 14,
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>
                  Удалить навсегда
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setDeleteModal(false)}
                activeOpacity={0.7}
                style={{
                  backgroundColor: theme.card,
                  paddingVertical: 14,
                  borderRadius: 14,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>
                  Отмена
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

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
        <View style={{ width: 24, alignItems: 'center' }}>{icon}</View>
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
          {value ? <IconCheck size={12} color={theme.bg} /> : null}
        </View>
      </TouchableOpacity>
    );

    return (
      <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ paddingBottom: 60 }}>
        <ScreenHeader title="Приватность" />

        <Section title="Профиль">
          <ToggleRow
            icon={<IconLock size={18} color={theme.text} />}
            title="Закрытый профиль"
            subtitle="Публикации видят только подписчики"
            value={isPrivateAccount}
            onToggle={() => setIsPrivateAccount(!isPrivateAccount)}
          />
          <ToggleRow
            icon={<IconEyeOff size={18} color={theme.text} />}
            title="Скрыть подписки"
            subtitle="Другие не смогут открыть список подписок"
            value={hideFollowingList}
            onToggle={() => setHideFollowingList(!hideFollowingList)}
          />
        </Section>

        <Section title="Личные данные">
          <ToggleRow
            icon={<IconPhone size={18} color={theme.text} />}
            title="Скрыть номер телефона"
            subtitle="Номер не будет виден в профиле"
            value={hidePhone}
            onToggle={() => setHidePhone(!hidePhone)}
          />
          <ToggleRow
            icon={<IconClock size={18} color={theme.text} />}
            title="Скрыть время захода"
            subtitle="Никто не увидит, когда вы в сети"
            value={hideOnline}
            onToggle={() => setHideOnline(!hideOnline)}
          />
        </Section>
      </ScrollView>
    );
  }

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
      </ScrollView>
    );
  }

  return null;
}

const styles = StyleSheet.create({});
