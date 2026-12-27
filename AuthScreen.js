import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
  Modal, FlatList,
} from 'react-native';
import { useT } from './i18n';
import { IconClose, IconCheck, IconChevronRight } from './Icons';

const CODE_DEMO = '1234';

const COUNTRIES = [
  { code: '+7', flag: '🇷🇺', name: 'Россия' },
  { code: '+7', flag: '🇰🇿', name: 'Казахстан' },
  { code: '+375', flag: '🇧🇾', name: 'Беларусь' },
  { code: '+380', flag: '🇺🇦', name: 'Украина' },
  { code: '+998', flag: '🇺🇿', name: 'Узбекистан' },
  { code: '+996', flag: '🇰🇬', name: 'Кыргызстан' },
  { code: '+992', flag: '🇹🇯', name: 'Таджикистан' },
  { code: '+993', flag: '🇹🇲', name: 'Туркменистан' },
  { code: '+994', flag: '🇦🇿', name: 'Азербайджан' },
  { code: '+995', flag: '🇬🇪', name: 'Грузия' },
  { code: '+374', flag: '🇦🇲', name: 'Армения' },
  { code: '+373', flag: '🇲🇩', name: 'Молдова' },
  { code: '+371', flag: '🇱🇻', name: 'Латвия' },
  { code: '+370', flag: '🇱🇹', name: 'Литва' },
  { code: '+372', flag: '🇪🇪', name: 'Эстония' },
  { code: '+1', flag: '🇺🇸', name: 'США' },
  { code: '+44', flag: '🇬🇧', name: 'Великобритания' },
  { code: '+49', flag: '🇩🇪', name: 'Германия' },
  { code: '+33', flag: '🇫🇷', name: 'Франция' },
  { code: '+39', flag: '🇮🇹', name: 'Италия' },
  { code: '+34', flag: '🇪🇸', name: 'Испания' },
  { code: '+90', flag: '🇹🇷', name: 'Турция' },
  { code: '+971', flag: '🇦🇪', name: 'ОАЭ' },
  { code: '+972', flag: '🇮🇱', name: 'Израиль' },
  { code: '+86', flag: '🇨🇳', name: 'Китай' },
  { code: '+81', flag: '🇯🇵', name: 'Япония' },
  { code: '+82', flag: '🇰🇷', name: 'Южная Корея' },
  { code: '+91', flag: '🇮🇳', name: 'Индия' },
];

export default function AuthScreen({ onAuth, theme, isDark }) {
  const { t } = useT();

  const [country, setCountry] = useState(COUNTRIES[0]);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [regName, setRegName] = useState('');
  const [regHandle, setRegHandle] = useState('');

  const cleanPhone = phone.replace(/\D/g, '');
  const fullPhone = `${country.code} ${phone}`.trim();

  const validatePhone = () => cleanPhone.length >= 7;
  const validateCode = () => code.trim() === CODE_DEMO;

  const sendCode = () => {
    setError('');
    if (!validatePhone()) {
      setError(t('auth_error_phone'));
      return;
    }
    if (isRegister && regName.trim().length < 2) {
      setError('Введите имя (минимум 2 символа)');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setCodeSent(true);
      Alert.alert('SMS', `${t('auth_code_demo')}`);
    }, 600);
  };

  const submitCode = () => {
    setError('');
    if (!validateCode()) {
      setError(t('auth_error_code'));
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (isRegister) {
        const handle = regHandle.trim()
          ? '@' + regHandle.trim().replace(/^@/, '').toLowerCase()
          : '@user_' + Date.now().toString().slice(-6);
        onAuth({
          mode: 'register',
          name: regName.trim(),
          phone: fullPhone,
          handle,
        });
      } else {
        onAuth({
          mode: 'login',
          name: 'Создатель Vest',
          phone: fullPhone,
          handle: '@vest_creator',
        });
      }
    }, 500);
  };

  const filteredCountries = COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      c.code.includes(search.trim())
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: theme.bg }}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={[styles.heroGlow, { backgroundColor: theme.primary }]} />
          <View style={[styles.heroGlow2, { backgroundColor: theme.accent }]} />
          <View style={styles.logoWrap}>
            <Text style={styles.logo}>Vest</Text>
            <View style={styles.logoDot} />
          </View>
          <Text style={styles.heroSub}>{t('auth_sub')}</Text>
        </View>

        <View style={styles.cardWrap}>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
              <TouchableOpacity
                onPress={() => { setIsRegister(false); setError(''); }}
                style={{
                  flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center',
                  backgroundColor: !isRegister ? theme.primary : theme.card,
                }}
              >
                <Text style={{ color: !isRegister ? '#FFF' : theme.text, fontWeight: '700', fontSize: 14 }}>
                  Вход
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => { setIsRegister(true); setError(''); }}
                style={{
                  flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center',
                  backgroundColor: isRegister ? theme.primary : theme.card,
                }}
              >
                <Text style={{ color: isRegister ? '#FFF' : theme.text, fontWeight: '700', fontSize: 14 }}>
                  Регистрация
                </Text>
              </TouchableOpacity>
            </View>

            {!codeSent ? (
              <>
                <Text style={[styles.label, { color: theme.textSec }]}>{t('auth_country')}</Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => { setPickerOpen(true); setSearch(''); }}
                  style={[styles.countryBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
                >
                  <Text style={{ fontSize: 22 }}>{country.flag}</Text>
                  <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15, flex: 1 }}>
                    {country.name}
                  </Text>
                  <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 15, marginRight: 4 }}>
                    {country.code}
                  </Text>
                  <IconChevronRight size={16} color={theme.textSec} />
                </TouchableOpacity>

                <Text style={[styles.label, { color: theme.textSec }]}>{t('auth_phone')}</Text>
                <View style={[styles.phoneRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={{ color: theme.text, fontWeight: '800', fontSize: 15 }}>
                    {country.code}
                  </Text>
                  <View style={{ width: 1, height: 22, backgroundColor: theme.border, marginHorizontal: 10 }} />
                  <TextInput
                    value={phone}
                    onChangeText={(v) => setPhone(v.replace(/[^\d\s\-()]/g, ''))}
                    keyboardType="phone-pad"
                    placeholder="999 123-45-67"
                    placeholderTextColor={theme.textSec}
                    style={[styles.input, { color: theme.text }]}
                    autoFocus
                  />
                </View>
                <Text style={{ color: theme.textSec, fontSize: 12, marginBottom: 14 }}>
                  {t('auth_phone_hint')}
                </Text>

                {isRegister ? (
                  <>
                    <Text style={[styles.label, { color: theme.textSec }]}>ИМЯ</Text>
                    <View style={[styles.phoneRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                      <TextInput
                        value={regName}
                        onChangeText={setRegName}
                        placeholder="Ваше имя"
                        placeholderTextColor={theme.textSec}
                        style={[styles.input, { color: theme.text }]}
                      />
                    </View>
                    <Text style={[styles.label, { color: theme.textSec }]}>ЮЗЕРНЕЙМ</Text>
                    <View style={[styles.phoneRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                      <Text style={{ color: theme.text, fontWeight: '800', fontSize: 15 }}>@</Text>
                      <View style={{ width: 1, height: 22, backgroundColor: theme.border, marginHorizontal: 10 }} />
                      <TextInput
                        value={regHandle}
                        onChangeText={(v) => setRegHandle(v.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase())}
                        placeholder="username"
                        placeholderTextColor={theme.textSec}
                        autoCapitalize="none"
                        style={[styles.input, { color: theme.text }]}
                      />
                    </View>
                  </>
                ) : null}
              </>
            ) : (
              <>
                <Text style={{ color: theme.text, fontSize: 16, fontWeight: '800', marginBottom: 6 }}>
                  {t('auth_code_title')}
                </Text>
                <Text style={{ color: theme.textSec, fontSize: 13, marginBottom: 14 }}>
                  {t('auth_code_sent')} {fullPhone}
                </Text>

                <View style={[styles.codeRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <TextInput
                    value={code}
                    onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 4))}
                    keyboardType="number-pad"
                    maxLength={4}
                    placeholder="••••"
                    placeholderTextColor={theme.textSec}
                    style={[styles.input, styles.codeInput, { color: theme.text }]}
                    autoFocus
                  />
                </View>
                <Text style={{ color: theme.textSec, fontSize: 12, textAlign: 'center', marginBottom: 10 }}>
                  {t('auth_code_demo')}
                </Text>
                <TouchableOpacity
                  onPress={() => { setCodeSent(false); setCode(''); setError(''); }}
                  style={{ alignItems: 'center', marginBottom: 10 }}
                >
                  <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>
                    {t('auth_change_number')}
                  </Text>
                </TouchableOpacity>
              </>
            )}
            {error ? (
              <View style={styles.errorBox}>
                <IconClose size={14} color={theme.danger} />
                <Text style={{ color: theme.danger, fontSize: 13, fontWeight: '600', flex: 1 }}>
                  {error}
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              onPress={codeSent ? submitCode : sendCode}
              disabled={loading}
              activeOpacity={0.85}
              style={[styles.btn, { backgroundColor: theme.primary, opacity: loading ? 0.7 : 1 }]}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  {codeSent ? <IconCheck size={16} color="#FFF" /> : null}
                  <Text style={styles.btnText}>{codeSent ? t('auth_login') : t('auth_next')}</Text>
                </View>
              )}
            </TouchableOpacity>

            {!codeSent ? (
              <Text style={{ color: theme.textSec, fontSize: 11, textAlign: 'center', marginTop: 14, lineHeight: 16 }}>
                {t('auth_terms')}
              </Text>
            ) : null}
          </View>
        </View>
      </ScrollView>

      <Modal visible={pickerOpen} transparent animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setPickerOpen(false)} />
          <View style={{
            backgroundColor: theme.surface,
            borderTopLeftRadius: 24, borderTopRightRadius: 24,
            maxHeight: '80%',
            paddingTop: 12,
          }}>
            <View style={{ alignItems: 'center', paddingBottom: 8 }}>
              <View style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: theme.muted }} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 10 }}>
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17 }}>{t('auth_country_title')}</Text>
              <TouchableOpacity onPress={() => setPickerOpen(false)} hitSlop={10}>
                <IconClose size={20} color={theme.textSec} />
              </TouchableOpacity>
            </View>
            <View style={{
              flexDirection: 'row', alignItems: 'center',
              backgroundColor: theme.card, borderRadius: 12,
              marginHorizontal: 20, paddingHorizontal: 12, marginBottom: 10,
            }}>
              <Text style={{ color: theme.textSec, fontSize: 14 }}>🔍</Text>
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder={t('auth_country_search')}
                placeholderTextColor={theme.textSec}
                style={{ flex: 1, color: theme.text, fontSize: 14, marginLeft: 8, paddingVertical: 10 }}
              />
            </View>
            <FlatList
              data={filteredCountries}
              keyExtractor={(item, idx) => `${item.code}_${item.name}_${idx}`}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 30 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    setCountry(item);
                    setPickerOpen(false);
                  }}
                  style={{
                    flexDirection: 'row', alignItems: 'center', gap: 12,
                    paddingHorizontal: 20, paddingVertical: 12,
                    borderBottomWidth: 0.5, borderBottomColor: theme.border,
                  }}
                >
                  <Text style={{ fontSize: 22 }}>{item.flag}</Text>
                  <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15, flex: 1 }}>
                    {item.name}
                  </Text>
                  <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 14 }}>
                    {item.code}
                  </Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={{ color: theme.textSec, textAlign: 'center', padding: 30, fontSize: 13 }}>
                  {t('auth_country_empty')}
                </Text>
              }
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    width: 300, height: 300, borderRadius: 150,
    opacity: 0.35,
    top: -120, left: -80,
  },
  heroGlow2: {
    position: 'absolute',
    width: 240, height: 240, borderRadius: 120,
    opacity: 0.3,
    bottom: -120, right: -60,
  },
  logoWrap: { flexDirection: 'row', alignItems: 'flex-start' },
  logo: { color: '#FFF', fontSize: 48, fontWeight: '900', letterSpacing: 2 },
  logoDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#FFF', marginTop: 10, marginLeft: 4 },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: '600', marginTop: 8 },
  cardWrap: { paddingHorizontal: 20, marginTop: -30 },
  card: {
    borderRadius: 26, borderWidth: 1, padding: 20,
    shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 }, elevation: 12,
  },
  label: {
    fontSize: 11, fontWeight: '700', letterSpacing: 1.2,
    marginBottom: 6, marginTop: 4,
  },
  countryBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1, borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 13, marginBottom: 14,
  },
  phoneRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 14,
    paddingHorizontal: 14, marginBottom: 10,
  },
  input: { flex: 1, paddingVertical: 13, fontSize: 16, fontWeight: '600' },
  codeRow: {
    borderWidth: 1, borderRadius: 14,
    paddingHorizontal: 14, marginBottom: 6,
  },
  codeInput: { textAlign: 'center', fontSize: 26, fontWeight: '800', letterSpacing: 10 },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginBottom: 12, padding: 10, borderRadius: 10,
    backgroundColor: 'rgba(255,59,92,0.1)',
  },
  btn: { paddingVertical: 15, borderRadius: 14, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
});
