import { DEFAULT_SETTINGS, DIFFICULTIES, MODES, TIME_OPTIONS, WORD_OPTIONS, type AppSettings, type TestResult } from './types';
import type { LetterResult } from './letterStats';
import type { LetterStyle } from './letterGenerator';

const SETTINGS_KEY = 'fasttype:settings';
const HISTORY_KEY = 'fasttype:history';
const MAX_HISTORY = 500;

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable (e.g. private mode) – the app keeps working without persistence.
  }
}

export function loadSettings(): AppSettings {
  const s = read<Partial<AppSettings>>(SETTINGS_KEY) ?? {};
  return {
    testType: s.testType === 'words' ? 'words' : DEFAULT_SETTINGS.testType,
    duration: (TIME_OPTIONS as readonly number[]).includes(s.duration ?? -1) ? s.duration! : DEFAULT_SETTINGS.duration,
    wordCount: (WORD_OPTIONS as readonly number[]).includes(s.wordCount ?? -1) ? s.wordCount! : DEFAULT_SETTINGS.wordCount,
    mode: s.mode && MODES.includes(s.mode) ? s.mode : DEFAULT_SETTINGS.mode,
    difficulty: s.difficulty && DIFFICULTIES.includes(s.difficulty) ? s.difficulty : DEFAULT_SETTINGS.difficulty,
    sound: s.sound === true,
    theme: s.theme === 'light' ? 'light' : 'dark',
  };
}

export const saveSettings = (s: AppSettings) => write(SETTINGS_KEY, s);

export function loadHistory(): TestResult[] {
  const h = read<TestResult[]>(HISTORY_KEY);
  return Array.isArray(h) ? h.filter((r) => r && typeof r.wpm === 'number' && typeof r.date === 'number') : [];
}

export function addResult(result: TestResult): TestResult[] {
  const history = loadHistory();
  if (!history.some((r) => r.id === result.id)) history.push(result);
  const trimmed = history.slice(-MAX_HISTORY);
  write(HISTORY_KEY, trimmed);
  return trimmed;
}

export function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    /* ignore */
  }
}

// ---------------------------------------------------------------------------------------------
// Letter Practice (stored separately so the main test's statistics are unaffected)
// ---------------------------------------------------------------------------------------------

const LETTER_HISTORY_KEY = 'fasttype:letter-history';
const LETTER_SETTINGS_KEY = 'fasttype:letter-settings';

export const LETTER_TIME_OPTIONS = [15, 30, 60] as const;
export const LETTER_WORD_OPTIONS = [10, 25, 50] as const;

export interface LetterSettings {
  letter: string; // uppercase A–Z
  testType: 'time' | 'words';
  duration: number;
  wordCount: number;
  style: LetterStyle;
}

export const DEFAULT_LETTER_SETTINGS: LetterSettings = { letter: 'R', testType: 'time', duration: 30, wordCount: 25, style: 'plain' };

export function loadLetterSettings(): LetterSettings {
  const s = read<Partial<LetterSettings>>(LETTER_SETTINGS_KEY) ?? {};
  const d = DEFAULT_LETTER_SETTINGS;
  return {
    letter: typeof s.letter === 'string' && /^[A-Z]$/.test(s.letter) ? s.letter : d.letter,
    testType: s.testType === 'words' ? 'words' : 'time',
    duration: (LETTER_TIME_OPTIONS as readonly number[]).includes(s.duration ?? -1) ? s.duration! : d.duration,
    wordCount: (LETTER_WORD_OPTIONS as readonly number[]).includes(s.wordCount ?? -1) ? s.wordCount! : d.wordCount,
    style: 'plain', // Letter Practice uses lowercase words only, no capitals or punctuation
  };
}

export const saveLetterSettings = (s: LetterSettings) => write(LETTER_SETTINGS_KEY, s);

export function loadLetterHistory(): LetterResult[] {
  const h = read<LetterResult[]>(LETTER_HISTORY_KEY);
  return Array.isArray(h) ? h.filter((r) => r && typeof r.letter === 'string' && typeof r.letterTotal === 'number') : [];
}

export function addLetterResult(result: LetterResult): LetterResult[] {
  const history = loadLetterHistory();
  if (!history.some((r) => r.id === result.id)) history.push(result);
  const trimmed = history.slice(-MAX_HISTORY);
  write(LETTER_HISTORY_KEY, trimmed);
  return trimmed;
}

export function clearLetterHistory() {
  try {
    localStorage.removeItem(LETTER_HISTORY_KEY);
  } catch {
    /* ignore */
  }
}
