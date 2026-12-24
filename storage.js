import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'vest_v1_';

export async function saveState(key, value) {
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (e) {
    // не критично — просто не сохранилось
  }
}

export async function loadState(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

export async function removeState(key) {
  try {
    await AsyncStorage.removeItem(PREFIX + key);
  } catch (e) {}
}
