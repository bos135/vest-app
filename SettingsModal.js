import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert, StyleSheet, Modal } from 'react-native';
import PrivacyPolicyScreen from './PrivacyPolicyScreen';
import { useT } from './i18n';
import { loadState, saveState } from './storage';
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
  const { t } = useT();
  const [section, setSection] = useState('main');
  const [policyOpen, setPolicyOpen] = useState(false);
  const [customHandle, setCustomHandle] = useState(userHandle);
  const [hidePhone, setHidePhone] = useState(true);
  const [hideOnline, setHideOnline] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [privacyLoaded, setPrivacyLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const [hp, ho] = await Promise.all([
        loadState('hidePhone', true),
        loadState('hideOnline', false),
      ]);
      setHidePhone(hp);
      setHideOnline(ho);
      setPrivacyLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (privacyLoaded) {
      saveState('hidePhone', hidePhone);
      saveState('hideOnline', hideOnline);
    }
  }, [hidePhone, hideOnline, privacyLoaded]);

  const saveCustomUsername = () => {
    let clean = customHandle.trim().toLowerCase();
    if (!clean.startsWith('@')) clean = '@' + clean;
    if (clean.length < 6) {
      Alert.alert(t('settings_short_username_title'), t('settings_short_username_text'));
      return;
    }
    setUserHandle(clean);
    Alert.alert(t('settings_done'), `${t('settings_username_done')}${clean}`);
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
          <Text style={{ color: theme.primary, fontWeight: '600', fontSize: 16 }}>{t('settings_back')}</Text>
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
          <ScreenHeader title={t('settings_title')} />

          <Section title={t('settings_account')}>
            <SettingsRow
              icon={<IconProfile size={18} color={theme.text} />}
              title={userHandle}
              subtitle={phone}
              onPress={() => setSection('username')}
            />
          </Section>

          <Section title={t('settings_privacy')}>
            <SettingsRow
              icon={<IconLock size={18} color={theme.text} />}
              title={t('settings_account_privacy_row')}
              subtitle={isPrivateAccount ? t('settings_account_privacy_closed') : t('settings_account_privacy_open')}
              onPress={() => setSection('privacy')}
            />
            <SettingsRow
              icon={<IconEyeOff size={18} color={theme.text} />}
              title={t('settings_account_following_row')}
              subtitle={hideFollowingList ? t('settings_account_following_hidden') : t('settings_account_following_visible')}
              onPress={() => setSection('privacy')}
            />
          </Section>

          <Section title={t('settings_appearance')}>
            <SettingsRow
              icon={isDark
                ? <IconMoon size={18} color={theme.text} />
                : <IconSun size={18} color={theme.text} />
              }
              title={t('settings_theme')}
              subtitle={isDark ? t('settings_theme_dark') : t('settings_theme_light')}
              onPress={() => setIsDark(!isDark)}
            />
          </Section>

          <Section title={t('settings_language')}>
            <TouchableOpacity
              onPress={() => setLang && setLang('ru')}
              style={{
                flexDirection: 'row', alignItems: 'center',
                paddingVertical: 14, paddingHorizontal: 20, gap: 14,
                borderBottomWidth: 0.5, borderBottomColor: theme.border,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15, flex: 1 }}>{t('lang_ru')}</Text>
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
              <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15, flex: 1 }}>{t('lang_en')}</Text>
              {lang === 'en' ? <IconCheck size={16} color={theme.primary} /> : null}
            </TouchableOpacity>
          </Section>

          <Section title={t('settings_notifications')}>
            <SettingsRow
              icon={<IconBell size={18} color={theme.text} />}
              title={t('settings_push')}
              subtitle={pushEnabled ? t('settings_push_on') : t('settings_push_off')}
              onPress={() => setPushEnabled(!pushEnabled)}
            />
          </Section>

          <Section title={t('settings_blocked')}>
            {blockedUsers.length === 0 ? (
              <Text style={{ color: theme.textSec, paddingHorizontal: 20, paddingVertical: 14, fontSize: 13 }}>
                {t('settings_none_blocked')}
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
                  <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>{t('settings_unblock')}</Text>
                </TouchableOpacity>
              ))
            )}
          </Section>

          <Section title={t('settings_reports')}>
            {reports.length === 0 ? (
              <Text style={{ color: theme.textSec, paddingHorizontal: 20, paddingVertical: 14, fontSize: 13 }}>
                {t('settings_none_reports')}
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
                      {r.title || t('settings_report_no_title')}
                    </Text>
                    <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 2 }}>
                      {r.type === 'post' ? t('settings_reports_line') : r.type === 'reel' ? t('settings_reports_line_reel') : t('settings_reports_line_message')} • @{r.author || '—'} • {r.reason}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </Section>

          <Section title={t('settings_help')}>
            <SettingsRow
              icon={<IconInfo size={18} color={theme.text} />}
              title={t('settings_about')}
              subtitle={t('settings_about_sub')}
              onPress={() => Alert.alert(t('settings_about_alert_title'), t('settings_about_alert_text'))}
            />
            <SettingsRow
              icon={<IconDocument size={18} color={theme.text} />}
              title={t('settings_policy')}
              subtitle={t('settings_policy_sub')}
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
            <Text style={{ color: theme.danger, fontWeight: '700', fontSize: 14 }}>{t('settings_logout')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setDeleteModal(true)}
            style={{
              marginTop: 12, marginHorizontal: 20,
              paddingVertical: 14, borderRadius: 12,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 13 }}>{t('settings_delete_row')}</Text>
          </TouchableOpacity>
        </ScrollView>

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
                {t('settings_delete_title')}
              </Text>

              <Text style={{
                color: theme.textSec,
                fontSize: 14,
                lineHeight: 20,
                textAlign: 'center',
                marginBottom: 24,
              }}>
                {t('settings_delete_text')}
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
                  {t('settings_delete_confirm')}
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
                  {t('settings_delete_cancel')}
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
        <ScreenHeader title={t('settings_privacy_title')} />

        <Section title={t('settings_privacy_section_profile')}>
          <ToggleRow
            icon={<IconLock size={18} color={theme.text} />}
            title={t('settings_private_profile')}
            subtitle={t('settings_private_profile_sub')}
            value={isPrivateAccount}
            onToggle={() => setIsPrivateAccount(!isPrivateAccount)}
          />
          <ToggleRow
            icon={<IconEyeOff size={18} color={theme.text} />}
            title={t('settings_hide_following')}
            subtitle={t('settings_hide_following_sub')}
            value={hideFollowingList}
            onToggle={() => setHideFollowingList(!hideFollowingList)}
          />
        </Section>

        <Section title={t('settings_privacy_section_personal')}>
          <ToggleRow
            icon={<IconPhone size={18} color={theme.text} />}
            title={t('settings_hide_phone')}
            subtitle={t('settings_hide_phone_sub')}
            value={hidePhone}
            onToggle={() => setHidePhone(!hidePhone)}
          />
          <ToggleRow
            icon={<IconClock size={18} color={theme.text} />}
            title={t('settings_hide_online')}
            subtitle={t('settings_hide_online_sub')}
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
        <ScreenHeader title={t('settings_username_title')} />

        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
          <Text style={{
            color: theme.textSec, fontWeight: '700', fontSize: 11,
            letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10,
          }}>
            {t('settings_username_change')}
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
              placeholder={t('settings_username_placeholder')}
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
            <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }}>{t('settings_save')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return null;
}

const styles = StyleSheet.create({});
