import { useSyncExternalStore } from 'react';
import { PHRASE_PAIRS } from './phrases';

export type Lang = 'vi' | 'en';

const STORAGE_KEY = 'cp_lang';
const VI_TO_EN = new Map(PHRASE_PAIRS.map(([vi, en]) => [vi.trim(), en.trim()]));
const PHRASES = new RegExp(
  [...VI_TO_EN.keys()].sort((a, b) => b.length - a.length)
    .map(phrase => phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g',
);
const listeners = new Set<() => void>();

export function getLang(): Lang {
  return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'vi';
}

/** Host elements translate their text by themselves; call t() only for alert(), confirm() and similar. */
export function t(text: string): string {
  if (getLang() === 'vi') return text;
  const trimmed = text.trim();
  const exact = VI_TO_EN.get(trimmed);
  return exact ? text.replace(trimmed, () => exact) : text.replace(PHRASES, match => VI_TO_EN.get(match) ?? match);
}

export function toggleLang() {
  localStorage.setItem(STORAGE_KEY, getLang() === 'vi' ? 'en' : 'vi');
  document.documentElement.lang = getLang();
  listeners.forEach(listener => listener());
}

export function useLang(): Lang {
  return useSyncExternalStore(listener => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, getLang);
}
