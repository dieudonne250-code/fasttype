import type { TestResult } from './types';
import type { LetterStyle } from './letterGenerator';

export interface LetterStats {
  /** Occurrences of the target letter in the part of the passage the user reached. */
  total: number;
  /** Occurrences typed right on the first attempt. */
  correct: number;
  /** Occurrences typed wrong (including ones fixed afterwards with backspace). */
  incorrect: number;
  /** correct / total × 100 (0 when there were none). */
  accuracy: number;
}

/**
 * Per-letter analysis. Matching is case-insensitive for *finding* the letter
 * (R and r both count), but the user must still type the exact case shown.
 */
export function computeLetterStats(passage: string, typed: string, errorPositions: readonly number[], letter: string): LetterStats {
  const l = letter.toLowerCase();
  const errors = new Set(errorPositions);
  let total = 0;
  let correct = 0;
  for (let i = 0; i < typed.length && i < passage.length; i++) {
    if (passage[i].toLowerCase() !== l) continue;
    total++;
    if (typed[i] === passage[i] && !errors.has(i)) correct++;
  }
  return { total, correct, incorrect: total - correct, accuracy: total ? (correct / total) * 100 : 0 };
}

export interface LetterResult {
  id: string;
  date: number;
  letter: string; // uppercase A–Z
  style: LetterStyle;
  testType: TestResult['testType'];
  target: number;
  wpm: number;
  accuracy: number;
  durationSec: number;
  letterTotal: number;
  letterCorrect: number;
  letterIncorrect: number;
  letterAccuracy: number;
}

export interface LetterSummary {
  letter: string;
  sessions: number;
  total: number;
  correct: number;
  /** Accuracy over every occurrence ever typed (not an average of session percentages). */
  accuracy: number;
  avgWpm: number;
  lastAccuracy: number;
}

export function summarizeLetters(history: readonly LetterResult[]): Map<string, LetterSummary> {
  const map = new Map<string, LetterSummary>();
  for (const r of history) {
    const s = map.get(r.letter) ?? { letter: r.letter, sessions: 0, total: 0, correct: 0, accuracy: 0, avgWpm: 0, lastAccuracy: 0 };
    s.avgWpm = (s.avgWpm * s.sessions + r.wpm) / (s.sessions + 1);
    s.sessions++;
    s.total += r.letterTotal;
    s.correct += r.letterCorrect;
    s.lastAccuracy = r.letterAccuracy;
    s.accuracy = s.total ? (s.correct / s.total) * 100 : 0;
    map.set(r.letter, s);
  }
  return map;
}

/** Practised letters with the lowest letter accuracy first (ties: slower first). */
export function hardestLetters(history: readonly LetterResult[], n = 3): LetterSummary[] {
  return [...summarizeLetters(history).values()]
    .filter((s) => s.total > 0)
    .sort((a, b) => a.accuracy - b.accuracy || a.avgWpm - b.avgWpm)
    .slice(0, n);
}
