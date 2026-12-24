import AsyncStorage from '@react-native-async-storage/async-storage';

const BAD_WORDS = [
  'хуй', 'пизд', 'еба', 'ебал', 'бля', 'сука', 'мразь', 'убью', 'убей',
  'насилие', 'наркотик', 'наркотики', 'спайс', 'мефедрон', 'кокаин',
  'терроризм', 'взрывчатка', 'оружие купить',
];

export function containsBadWords(text) {
  if (!text) return false;
  const lower = String(text).toLowerCase();
  return BAD_WORDS.some((w) => lower.includes(w));
}

export function filterText(text) {
  if (!text) return '';
  let result = String(text);
  BAD_WORDS.forEach((w) => {
    const re = new RegExp(w, 'gi');
    result = result.replace(re, '***');
  });
  return result;
}

const REPORTS_KEY = 'vest_reports';

export async function saveReport(report) {
  try {
    const raw = await AsyncStorage.getItem(REPORTS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    list.push({ ...report, id: `rep_${Date.now()}`, date: new Date().toISOString() });
    await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    return false;
  }
}

export async function getReports() {
  try {
    const raw = await AsyncStorage.getItem(REPORTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}
