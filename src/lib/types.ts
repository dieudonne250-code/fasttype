export type TestType = 'time' | 'words';
export type Mode = 'basic' | 'punctuation' | 'capitalization';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type Theme = 'dark' | 'light';

export const TIME_OPTIONS = [10, 15, 30, 60] as const;
export const WORD_OPTIONS = [10, 15, 25, 50, 60, 95] as const;
export const MODES: readonly Mode[] = ['basic', 'punctuation', 'capitalization'];
export const DIFFICULTIES: readonly Difficulty[] = ['beginner', 'intermediate', 'advanced'];

export const MODE_LABELS: Record<Mode, string> = {
  basic: 'Basic',
  punctuation: 'Punctuation',
  capitalization: 'Capitalization',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

/** Settings that shape a typing test. Changing any of these starts a new test. */
export interface TestSettings {
  testType: TestType;
  duration: number; // seconds, used when testType === 'time'
  wordCount: number; // words, used when testType === 'words'
  mode: Mode;
  difficulty: Difficulty;
}

export interface AppSettings extends TestSettings {
  sound: boolean;
  theme: Theme;
}

export interface TestResult {
  id: string;
  date: number; // epoch ms
  wpm: number;
  cpm: number;
  accuracy: number; // 0-100
  correct: number;
  incorrect: number;
  total: number;
  durationSec: number; // actual elapsed seconds
  testType: TestType;
  target: number; // the selected duration (s) or word count
  mode: Mode;
  difficulty: Difficulty;
}

export const DEFAULT_SETTINGS: AppSettings = {
  testType: 'time',
  duration: 30,
  wordCount: 25,
  mode: 'basic',
  difficulty: 'beginner',
  sound: false,
  theme: 'dark',
};
