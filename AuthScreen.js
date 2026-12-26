import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { IconClose, IconCheck, IconProfile, IconLock } from './Icons';

const CODE_DEMO = '1234';

export default function AuthScreen({ onAuth, theme, isDark }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+7 ');
  const [handle, setHandle] = useState('@');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const cleanPhone = phone.replace(/\D/g, '');
  const cleanHandle = handle.trim().toLowerCase();

  const validatePhone = () => cleanPhone.length >= 10;
  const validateName = () => name.trim().length >= 2;
  const validateHandle = () => cleanHandle.startsWith('@') && cleanHandle.length >= 4;
  const validateCode = () => code.trim() === CODE_DEMO;

  const sendCode = () => {
    setError('');
    if (mode === 'register') {
      if (!validateName()) {
        setError('Введите имя (минимум 2 символа)');
        return;
      }
      if (!validateHandle()) {
        setError('Юзернейм должен начинаться с @ и быть не короче 4 символов');
        return;
      }
    }
    if (!validatePhone()) {
      setError('Введите корректный номер телефона');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setCodeSent(true);
      Alert.alert('SMS код', `Демо-код: ${CODE_DEMO}`);
    }, 600);
  };

  const submit = () => {
    setError('');
    if (!codeSent) {
      sendCode();
      return;
    }
    if (!validateCode()) {
      setError('Неверный код. Демо-код: 1234');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onAuth({
        mode,
        name: mode === 'register' ? name.trim() : 'Создатель Vest',
        phone,
        handle: mode === 'register' ? cleanHandle : '@vest_creator',
      });
    }, 500);
  };

  const switchMode = (m) => {
    setMode(m);
    setError('');
    setCodeSent(false);
    setCode('');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: theme.bg }}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        {/* Градиентная шапка */}
        <View style={styles.hero}>
          <View style={[styles.heroGlow, { backgroundColor: theme.primary }]} />
          <View style={[styles.heroGlow2, { backgroundColor: theme.accent }]} />

          <View style={styles.logoWrap}>
            <Text style={styles.logo}>Vest</Text>
            <View style={styles.logoDot} />
          </View>
          <Text style={styles.heroSub}>
            {mode === 'login' ? 'С возвращением' : 'Создайте аккаунт за минуту'}
          </Text>
        </View>

        {/* Карточка */}
        <View style={styles.cardWrap}>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {/* Сегментированный переключатель */}
            <View style={[styles.segment, { backgroundColor: theme.card }]}>
              <TouchableOpacity
                onPress={() => switchMode('login')}
                style={[styles.segmentItem, mode === 'login' && { backgroundColor: theme.primary }]}
                activeOpacity={0.8}
              >
                <Text style={{
                  color: mode === 'login' ? '#FFF' : theme.text,
                  fontWeight: '800', fontSize: 14,
                }}>
                  Вход
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => switchMode('register')}
                style={[styles.segmentItem, mode === 'register' && { backgroundColor: theme.primary }]}
                activeOpacity={0.8}
              >
                <Text style={{
                  color: mode === 'register' ? '#FFF' : theme.text,
                  fontWeight: '800', fontSize: 14,
                }}>
                  Регистрация
                </Text>
              </TouchableOpacity>
            </View>

            {mode === 'register' ? (
              <>
                <Text style={[styles.label, { color: theme.textSec }]}>ИМЯ</Text>
                <View style={[styles.field, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <IconProfile size={16} color={theme.textSec} />
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Как вас зовут"
                    placeholderTextColor={theme.textSec}
                    style={[styles.input, { color: theme.text }]}
                  />
                </View>

                <Text style={[styles.label, { color: theme.textSec }]}>ЮЗЕРНЕЙМ</Text>
                <View style={[styles.field, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={{ color: theme.textSec, fontSize: 15, fontWeight: '700' }}>@</Text>
                  <TextInput
                    value={handle.replace('@', '')}
                    onChangeText={(v) => setHandle('@' + v.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase())}
                    placeholder="username"
                    placeholderTextColor={theme.textSec}
                    autoCapitalize="none"
                    style={[styles.input, { color: theme.text }]}
                  />
                </View>
              </>
            ) : null}

            <Text style={[styles.label, { color: theme.textSec }]}>ТЕЛЕФОН</Text>
            <View style={[styles.field, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={{ color: theme.textSec, fontSize: 15, fontWeight: '700' }}>☎</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="+7 999 123-45-67"
                placeholderTextColor={theme.textSec}
                style={[styles.input, { color: theme.text }]}
              />
            </View>

            {codeSent ? (
              <>
                <Text style={[styles.label, { color: theme.textSec }]}>КОД ИЗ SMS</Text>
                <View style={[styles.field, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <IconLock size={16} color={theme.textSec} />
                  <TextInput
                    value={code}
                    onChangeText={setCode}
                    keyboardType="number-pad"
                    maxLength={4}
                    placeholder="••••"
                    placeholderTextColor={theme.textSec}
                    style={[styles.input, styles.codeInput, { color: theme.text }]}
                  />
                </View>
                <Text style={{ color: theme.textSec, fontSize: 12, textAlign: 'center', marginBottom: 10 }}>
                  Демо-код: {CODE_DEMO}
                </Text>
              </>
            ) : null}

            {error ? (
              <View style={styles.errorBox}>
                <IconClose size={14} color={theme.danger} />
                <Text style={{ color: theme.danger, fontSize: 13, fontWeight: '600', flex: 1 }}>
                  {error}
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              onPress={submit}
              disabled={loading}
              activeOpacity={0.85}
              style={[styles.btn, { backgroundColor: theme.primary, opacity: loading ? 0.7 : 1 }]}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  {codeSent ? <IconCheck size={16} color="#FFF" /> : null}
                  <Text style={styles.btnText}>
                    {codeSent
                      ? mode === 'login' ? 'Войти' : 'Создать аккаунт'
                      : 'Получить код'}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => switchMode(mode === 'login' ? 'register' : 'login')}
              style={{ marginTop: 14, alignItems: 'center' }}
            >
              <Text style={{ color: theme.textSec, fontSize: 13 }}>
                {mode === 'login' ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
                <Text style={{ color: theme.primary, fontWeight: '800' }}>
                  {mode === 'login' ? 'Зарегистрироваться' : 'Войти'}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.footerText, { color: theme.textSec }]}>
            Продолжая, вы соглашаетесь с условиями использования
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    width: 320, height: 320, borderRadius: 160,
    opacity: 0.35,
    top: -120, left: -80,
  },
  heroGlow2: {
    position: 'absolute',
    width: 260, height: 260, borderRadius: 130,
    opacity: 0.3,
    bottom: -120, right: -60,
  },
  logoWrap: { flexDirection: 'row', alignItems: 'flex-start' },
  logo: {
    color: '#FFF', fontSize: 52, fontWeight: '900', letterSpacing: 2,
  },
  logoDot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: '#FFF', marginTop: 12, marginLeft: 4,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: '600', marginTop: 8,
  },
  cardWrap: {
    paddingHorizontal: 20,
    marginTop: -40,
  },
  card: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  segment: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    marginBottom: 18,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 6,
    marginTop: 4,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 15,
  },
  codeInput: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 8,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,59,92,0.1)',
  },
  btn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  btnText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 15,
  },
  footerText: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 16,
  },
});
