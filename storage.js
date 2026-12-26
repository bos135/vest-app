import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'vest_v1_';
const GLOBAL_PREFIX = 'vest_global_';

let userPrefix = '';

export function setUser(phone) {
  const clean = String(phone || '').replace(/[^\d]/g, '');
  userPrefix = clean ? `${PREFIX}${clean}_` : PREFIX;
}

export function clearUser() {
  userPrefix = '';
}

export async function saveState(key, value) {
  try {
    const prefix = userPrefix || PREFIX;
    await AsyncStorage.setItem(prefix + key, JSON.stringify(value));
  } catch (e) {}
}

export async function loadState(key, fallback) {
  try {
    const prefix = userPrefix || PREFIX;
    const raw = await AsyncStorage.getItem(prefix + key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

export async function removeState(key) {
  try {
    const prefix = userPrefix || PREFIX;
    await AsyncStorage.removeItem(prefix + key);
  } catch (e) {}
}

export async function saveGlobal(key, value) {
  try {
    await AsyncStorage.setItem(GLOBAL_PREFIX + key, JSON.stringify(value));
  } catch (e) {}
}

export async function loadGlobal(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(GLOBAL_PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}
