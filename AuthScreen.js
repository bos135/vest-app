import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { THEMES } from './data';
import { IconClose, IconProfile, IconCheck } from './Icons';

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

  const validateHandle = () => {
    if (!cleanHandle.startsWith('@')) return false;
    return cleanHandle.length >= 4;
  };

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
        {/* Шапка с градиентом */}
        <View style={{ height: 220, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{
            position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
            backgroundColor: theme.accent, opacity: 0.4,
          }} />
          <Text style={{ color: '#FFF', fontSize: 42, fontWeight: '900', letterSpacing: 2 }}>Vest</Text>
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: 6, fontWeight: '600' }}>
            {mode === 'login' ? 'Вход в аккаунт' : 'Создание аккаунта'}
          </Text>
        </View>

        <View style={{ padding: 24, marginTop: -30 }}>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {/* Вкладки */}
            <View style={[styles.segment, { backgroundColor: theme.card }]}>
              <TouchableOpacity
                onPress={() => switchMode('login')}
                style={[styles.segmentItem, mode === 'login' && { backgroundColor: theme.primary }]}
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
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Как вас зовут"
                  placeholderTextColor={theme.textSec}
                  style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                />

                <Text style={[styles.label, { color: theme.textSec }]}>ЮЗЕРНЕЙМ</Text>
                <TextInput
                  value={handle}
                  onChangeText={(v) => {
                    const cleaned = v.replace(/\s/g, '');
                    setHandle(cleaned.startsWith('@') ? cleaned : '@' + cleaned);
                  }}
                  placeholder="@username"
                  placeholderTextColor={theme.textSec}
                  autoCapitalize="none"
                  style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                />
              </>
            ) : null}

            <Text style={[styles.label, { color: theme.textSec }]}>ТЕЛЕФОН</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="+7 999 123-45-67"
              placeholderTextColor={theme.textSec}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />

            {codeSent ? (
              <>
                <Text style={[styles.label, { color: theme.textSec }]}>КОД ИЗ SMS</Text>
                <TextInput
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  maxLength={4}
                  placeholder="••••"
                  placeholderTextColor={theme.textSec}
                  style={[
                    styles.input,
                    styles.codeInput,
                    { backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
                  ]}
                />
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
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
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
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    marginBottom: 12,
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
});
