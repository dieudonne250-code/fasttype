import { describe, expect, it } from 'vitest';
import { generatePassage, generateWords } from '../lib/generator';
import { computeStats, countChars, performanceMessage } from '../lib/stats';
import { initialState, testReducer, type TestState } from '../hooks/useTypingTest';
import { DIFFICULTIES, MODES, TIME_OPTIONS, WORD_OPTIONS, type TestSettings } from '../lib/types';

const base: TestSettings = { testType: 'words', duration: 30, wordCount: 10, mode: 'basic', difficulty: 'beginner' };

describe('passage generator', () => {
  it.each(WORD_OPTIONS.flatMap((n) => MODES.flatMap((m) => DIFFICULTIES.map((d) => [n, m, d] as const))))(
    '%i words · %s · %s gives exactly that many words',
    (n, mode, difficulty) => {
      for (let k = 0; k < 20; k++) {
        const p = generatePassage({ ...base, wordCount: n, mode, difficulty });
        expect(p.split(' ')).toHaveLength(n);
        expect(p).not.toMatch(/\s{2}|^\s|\s$/);
      }
    },
  );

  it('basic mode is lowercase letters and spaces only', () => {
    for (const d of DIFFICULTIES) for (let k = 0; k < 50; k++) {
      expect(generatePassage({ ...base, wordCount: 95, difficulty: d })).toMatch(/^[a-z]+( [a-z]+)*$/);
    }
  });

  it('punctuation mode is lowercase, uses only the allowed marks and covers all of them', () => {
    const seen = new Set<string>();
    for (const d of DIFFICULTIES) for (let k = 0; k < 60; k++) {
      const p = generatePassage({ ...base, wordCount: 95, mode: 'punctuation', difficulty: d });
      expect(p).toMatch(/^[a-z ,.?!':;]+$/);
      expect(p).toMatch(/[.?!]$/);
      for (const ch of p) if (/[,.?!':;]/.test(ch)) seen.add(ch);
    }
    expect([...seen].sort()).toEqual([...",.?!':;"].sort());
  });

  it('capitalization mode capitalises sentence starts and ends sentences with punctuation', () => {
    for (const d of DIFFICULTIES) for (let k = 0; k < 50; k++) {
      const words = generateWords(95, 'capitalization', d);
      expect(words[0][0]).toMatch(/[A-Z]/);
      words.forEach((w, i) => {
        if (i > 0 && /[.?!]$/.test(words[i - 1])) expect(w[0]).toMatch(/[A-Z]/);
      });
      expect(words[words.length - 1]).toMatch(/[.?!]$/);
      expect(words.join(' ')).toMatch(/[a-z]/); // ordinary lowercase words too
    }
  });

  it.each(TIME_OPTIONS)('timed %is test has enough text for 240 wpm', (t) => {
    for (const mode of MODES) {
      const p = generatePassage({ ...base, testType: 'time', duration: t, mode });
      expect(p.split(' ').length).toBeGreaterThanOrEqual(Math.max(100, t * 4));
    }
  });

  it('passages are random', () => {
    expect(generatePassage({ ...base, wordCount: 25 })).not.toBe(generatePassage({ ...base, wordCount: 25 }));
  });
});

describe('statistics', () => {
  it('counts correct and incorrect characters position by position', () => {
    expect(countChars('hwllo wo', 'hello world')).toEqual({ correct: 7, incorrect: 1 });
    expect(countChars('Hello', 'hello')).toEqual({ correct: 4, incorrect: 1 }); // case matters
    expect(countChars('hi,', 'hi.')).toEqual({ correct: 2, incorrect: 1 }); // punctuation matters
  });

  it('applies the WPM, CPM and accuracy formulas', () => {
    // 250 correct chars in 60s = 50 wpm, 250 cpm. 250 / (250 + 10 + 15) = 90.909…%
    const s = computeStats({ correct: 250, incorrect: 10 }, 15, 60_000);
    expect(s.wpm).toBeCloseTo(50);
    expect(s.cpm).toBeCloseTo(250);
    expect(s.incorrect).toBe(25);
    expect(s.total).toBe(275);
    expect(s.accuracy).toBeCloseTo((250 / 275) * 100);
    // 30 seconds: 100 correct chars → (100/5)/0.5 = 40 wpm
    expect(computeStats({ correct: 100, incorrect: 0 }, 0, 30_000).wpm).toBeCloseTo(40);
    expect(computeStats({ correct: 0, incorrect: 0 }, 0, 0)).toMatchObject({ wpm: 0, accuracy: 0 });
  });

  it.each([
    [10, 'Keep practicing'], [19.4, 'Keep practicing'], [20, 'Good start'], [35, 'Good start'], [36, 'Improving'],
    [50, 'Improving'], [51, 'Very good'], [70, 'Very good'], [71, 'Excellent'], [90, 'Excellent'], [91, 'Outstanding'],
  ])('%d wpm → %s', (wpm, title) => expect(performanceMessage(wpm).title).toBe(title));
});

describe('test state machine', () => {
  const type = (s: TestState, value: string, now: number) => testReducer(s, { type: 'input', value, now });

  it('starts the timer with the first keystroke, not before', () => {
    let s = initialState({ ...base, testType: 'time', duration: 10 }, 'hello world '.repeat(40).trim());
    s = testReducer(s, { type: 'tick', now: 5000 });
    expect(s.status).toBe('idle');
    expect(s.startTime).toBeNull();
    s = type(s, 'h', 7000);
    expect(s.status).toBe('running');
    expect(s.startTime).toBe(7000);
  });

  it.each(TIME_OPTIONS)('a %is timed test ends exactly when time runs out', (t) => {
    const passage = 'abc '.repeat(500).trim();
    let s = initialState({ ...base, testType: 'time', duration: t }, passage);
    s = type(s, 'a', 1000);
    s = type(s, 'abc ', 2000);
    s = testReducer(s, { type: 'tick', now: 1000 + t * 1000 - 1 });
    expect(s.status).toBe('running');
    s = testReducer(s, { type: 'tick', now: 1000 + t * 1000 + 80 });
    expect(s.status).toBe('finished');
    expect(s.result!.durationSec).toBe(t);
    expect(s.result!.wpm).toBeCloseTo(4 / 5 / (t / 60));
    // Late keystrokes are ignored.
    expect(type(s, 'abc a', 999999)).toBe(s);
  });

  it.each(WORD_OPTIONS)('a %i-word test ends when the last character is typed', (n) => {
    const passage = generatePassage({ ...base, wordCount: n });
    let s = initialState({ ...base, wordCount: n }, passage);
    s = type(s, passage[0], 0);
    s = type(s, passage.slice(0, -1), 30_000);
    expect(s.status).toBe('running');
    s = type(s, passage, 60_000);
    expect(s.status).toBe('finished');
    expect(s.result).toMatchObject({ correct: passage.length, incorrect: 0, accuracy: 100, durationSec: 60, target: n });
    expect(s.result!.wpm).toBeCloseTo(passage.length / 5);
  });

  it('allows mistakes, keeps them, and counts fixed mistakes against accuracy', () => {
    let s = initialState(base, 'the cat sat');
    s = type(s, 'thx', 0); // x is wrong – it is kept, not blocked or corrected
    expect(s.typed).toBe('thx');
    expect(countChars(s.typed, s.passage)).toEqual({ correct: 2, incorrect: 1 });
    s = type(s, 'th', 100); // backspace the mistake
    expect(s.corrected).toBe(1);
    s = type(s, 'th', 100);
    s = type(s, 'the', 200);
    s = type(s, 'th', 300); // backspacing a *correct* char is not a mistake
    expect(s.corrected).toBe(1);
    s = type(s, 'the cat sat', 12_000);
    expect(s.status).toBe('finished');
    expect(s.result).toMatchObject({ correct: 11, incorrect: 1, total: 12 });
    expect(s.result!.accuracy).toBeCloseTo((11 / 12) * 100);
  });

  it('never accepts more characters than the passage has', () => {
    let s = initialState(base, 'ab');
    s = type(s, 'abcdef', 0);
    expect(s.typed).toBe('ab');
  });

  it('reset clears everything', () => {
    let s = initialState(base, 'one two');
    s = type(s, 'onx', 0);
    s = type(s, 'on', 10);
    s = testReducer(s, { type: 'reset', settings: base, passage: 'one two' });
    expect(s).toEqual(initialState(base, 'one two'));
  });

  it('extends timed passages but not finished tests', () => {
    let s = initialState({ ...base, testType: 'time' }, 'a b');
    s = testReducer(s, { type: 'extend', text: ' c d' });
    expect(s.passage).toBe('a b c d');
  });
});
