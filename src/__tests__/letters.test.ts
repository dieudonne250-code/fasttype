import { describe, expect, it } from 'vitest';
import { initialState, testReducer, type TestState } from '../hooks/useTypingTest';
import { generateLetterPassage, generateLetterWords, KNOWN_WORDS, letterShare } from '../lib/letterGenerator';
import { computeLetterStats, hardestLetters, type LetterResult } from '../lib/letterStats';
import { parseLetter } from '../pages/LetterPracticePage';
import type { TestSettings } from '../lib/types';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const REQUIRED = ['A', 'R', 'S', 'T', 'Q', 'X', 'Z', 'J'];
const bare = (w: string) => w.replace(/[^A-Za-z]/g, '').toLowerCase();
const words = (L: string, n = 50, style: 'sentences' | 'plain' = 'plain') => generateLetterWords(L, n, style);

describe('letter passage generator', () => {
  it.each(ALPHABET)('letter %s: real words only, letter-rich, exact word counts', (L) => {
    let share = 0;
    const runs = 30;
    for (let k = 0; k < runs; k++) {
      for (const n of [10, 25, 50]) {
        const w = words(L, n);
        expect(w).toHaveLength(n);
        for (const word of w) expect(KNOWN_WORDS.has(bare(word)), `"${word}" is not a known word`).toBe(true);
      }
      share += letterShare(words(L, 50).join(' '), L);
    }
    const avg = share / runs;
    // 65–80% target; the rarest letters (J, Q, X, Z) are allowed to dip slightly below.
    expect(avg).toBeGreaterThanOrEqual('JQXZ'.includes(L) ? 0.58 : 0.65);
  });

  it.each(REQUIRED)('letter %s: average share lands in the 65–80%% band (or close for rare letters)', (L) => {
    let share = 0;
    for (let k = 0; k < 50; k++) share += letterShare(words(L, 50).join(' '), L);
    const avg = share / 50;
    expect(avg).toBeLessThanOrEqual(0.8);
    expect(avg).toBeGreaterThanOrEqual('JQXZ'.includes(L) ? 0.58 : 0.65);
  });

  it.each(REQUIRED)('letter %s: lowercase words only, no capitals or punctuation, varies between runs', (L) => {
    const text = words(L, 50).join(' ');
    expect(text).toMatch(/^[a-z]+( [a-z]+)*$/);
    expect(words(L, 50).join(' ')).not.toBe(text);
  });

  it.each(REQUIRED)('letter %s: words are not just repeated', (L) => {
    const w = words(L, 50).map(bare);
    expect(new Set(w).size / w.length).toBeGreaterThan(0.45); // incl. "the", "a", "and"…
    for (let i = 1; i < w.length; i++) if (w[i].length > 3) expect(w[i]).not.toBe(w[i - 1]);
  });

  it('uses "an" before vowel sounds', () => {
    for (let k = 0; k < 100; k++) {
      const w = words('a', 50, 'sentences');
      for (let i = 0; i < w.length - 1; i++) {
        if (/^a$/i.test(w[i])) expect(bare(w[i + 1])).not.toMatch(/^[aeio]/);
        if (/^an$/i.test(w[i])) expect(bare(w[i + 1])).toMatch(/^([aeiou]|hour|honest|honor)/); // "an honest"
      }
    }
  });

  it('plain style is lowercase letters and spaces only', () => {
    for (const L of REQUIRED) expect(words(L, 50, 'plain').join(' ')).toMatch(/^[a-z]+( [a-z]+)*$/);
  });

  it('timed passages are long enough for fast typists', () => {
    const s: TestSettings = { testType: 'time', duration: 60, wordCount: 25, mode: 'basic', difficulty: 'beginner' };
    expect(generateLetterPassage(s, { letter: 'Q', style: 'plain' }).split(' ').length).toBeGreaterThanOrEqual(240);
  });

  it('rejects non-letters', () => {
    expect(() => generateLetterWords('1', 10)).toThrow();
  });
});

describe('letter input validation', () => {
  it('accepts one letter in either case and normalises to uppercase', () => {
    expect(parseLetter('r')).toEqual({ letter: 'R' });
    expect(parseLetter('Z')).toEqual({ letter: 'Z' });
    expect(parseLetter(' q ')).toEqual({ letter: 'Q' });
    expect(parseLetter('')).toBeNull();
  });
  it.each(['1', '7', 'r2', 'ab', 'RR', '!', '.', 'é', 'ß', '?'])('rejects %j', (v) => {
    expect(parseLetter(v)).toHaveProperty('error');
  });
});

describe('letter statistics', () => {
  it('counts target letters case-insensitively, first-try correctness only', () => {
    // "Rare river": r at 0 (R), 2, 5, 9. Position 2 was mistyped (later fixed), position 9 is still wrong.
    const stats = computeLetterStats('Rare river', 'Rare rivex', [2, 9], 'r');
    expect(stats).toEqual({ total: 4, correct: 2, incorrect: 2, accuracy: 50 });
  });

  it('only counts the part of the passage that was reached', () => {
    expect(computeLetterStats('red rover', 'red', [], 'R')).toEqual({ total: 1, correct: 1, incorrect: 0, accuracy: 100 });
  });

  it('case must match: typing "r" for "R" is incorrect', () => {
    expect(computeLetterStats('Rx', 'rx', [0], 'r').incorrect).toBe(1);
  });

  it('matches the example from the brief: 45 of 48 = 93.75%', () => {
    const passage = 'r'.repeat(48);
    const s = computeLetterStats(passage, passage, [3, 10, 20], 'R');
    expect(s).toMatchObject({ total: 48, correct: 45, incorrect: 3 });
    expect(s.accuracy).toBe(93.75);
  });

  it('ranks the hardest letters by accuracy', () => {
    const r = (letter: string, c: number, t: number): LetterResult => ({
      id: letter + c, date: 0, letter, style: 'sentences', testType: 'time', target: 30, wpm: 40, accuracy: 90,
      durationSec: 30, letterTotal: t, letterCorrect: c, letterIncorrect: t - c, letterAccuracy: (c / t) * 100,
    });
    const hardest = hardestLetters([r('A', 10, 10), r('Q', 6, 10), r('Q', 8, 10), r('X', 9, 10)]);
    expect(hardest.map((h) => h.letter)).toEqual(['Q', 'X', 'A']);
    expect(hardest[0].accuracy).toBe(70);
  });
});

describe('engine records mistake positions', () => {
  const s0 = (): TestState =>
    initialState({ testType: 'words', duration: 30, wordCount: 10, mode: 'basic', difficulty: 'beginner' }, 'river road');
  it('keeps a position even after the mistake is fixed', () => {
    let s = testReducer(s0(), { type: 'input', value: 'ri', now: 0 });
    s = testReducer(s, { type: 'input', value: 'rix', now: 1 });
    s = testReducer(s, { type: 'input', value: 'ri', now: 2 });
    s = testReducer(s, { type: 'input', value: 'riv', now: 3 });
    expect(s.errorPositions).toEqual([2]);
    s = testReducer(s, { type: 'input', value: 'river road', now: 10_000 });
    expect(s.status).toBe('finished');
    expect(computeLetterStats(s.passage, s.typed, s.errorPositions, 'r')).toMatchObject({ total: 3, correct: 3 });
    expect(computeLetterStats(s.passage, s.typed, s.errorPositions, 'v')).toMatchObject({ total: 1, correct: 0, incorrect: 1 });
  });
});
