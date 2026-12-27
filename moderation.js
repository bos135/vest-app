import { loadState, saveState } from './storage';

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

export async function saveReport(report) {
  try {
    const list = await loadState('reports', []);
    const next = [...list, { ...report, id: `rep_${Date.now()}`, date: new Date().toISOString() }];
    await saveState('reports', next);
    return true;
  } catch (e) {
    return false;
  }
}

export async function getReports() {
  return loadState('reports', []);
}
