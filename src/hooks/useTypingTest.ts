import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { generateExtension, generatePassage } from '../lib/generator';
import { computeStats, countChars, type TypingStats } from '../lib/stats';
import type { TestResult, TestSettings } from '../lib/types';

export type TestStatus = 'idle' | 'running' | 'finished';

export interface TestState {
  settings: TestSettings;
  passage: string;
  typed: string;
  /** Wrong characters that were removed with backspace (still count as mistakes). */
  corrected: number;
  /** Passage positions where a wrong character was typed at least once (sorted, unique). */
  errorPositions: number[];
  status: TestStatus;
  startTime: number | null;
  now: number;
  result: TestResult | null;
}

export type TestAction =
  | { type: 'input'; value: string; now: number }
  | { type: 'tick'; now: number }
  | { type: 'reset'; settings: TestSettings; passage: string }
  | { type: 'extend'; text: string };

export function initialState(settings: TestSettings, passage: string): TestState {
  return { settings, passage, typed: '', corrected: 0, errorPositions: [], status: 'idle', startTime: null, now: 0, result: null };
}

function finish(state: TestState, endTime: number): TestState {
  const start = state.startTime ?? endTime;
  const elapsed = Math.max(0, endTime - start);
  const stats = computeStats(countChars(state.typed, state.passage), state.corrected, elapsed);
  const { settings } = state;
  const result: TestResult = {
    id: `${endTime}-${state.typed.length}`,
    date: endTime,
    wpm: stats.wpm,
    cpm: stats.cpm,
    accuracy: stats.accuracy,
    correct: stats.correct,
    incorrect: stats.incorrect,
    total: stats.total,
    durationSec: elapsed / 1000,
    testType: settings.testType,
    target: settings.testType === 'time' ? settings.duration : settings.wordCount,
    mode: settings.mode,
    difficulty: settings.difficulty,
  };
  return { ...state, status: 'finished', now: endTime, result };
}

export function testReducer(state: TestState, action: TestAction): TestState {
  switch (action.type) {
    case 'reset':
      return initialState(action.settings, action.passage);

    case 'extend':
      return state.status === 'finished' ? state : { ...state, passage: state.passage + action.text };

    case 'tick': {
      if (state.status !== 'running' || state.startTime === null) return state;
      if (state.settings.testType === 'time') {
        const end = state.startTime + state.settings.duration * 1000;
        if (action.now >= end) return finish(state, end);
      }
      return { ...state, now: action.now };
    }

    case 'input': {
      if (state.status === 'finished') return state;
      const { passage, settings } = state;

      // A keystroke that arrives after the time limit does not count.
      if (state.status === 'running' && settings.testType === 'time' && state.startTime !== null) {
        const end = state.startTime + settings.duration * 1000;
        if (action.now >= end) return finish(state, end);
      }

      const old = state.typed;
      const value = action.value.slice(0, passage.length);
      if (value === old) return state;

      // Work out what changed: characters after the common prefix were deleted and/or added.
      let p = 0;
      const m = Math.min(old.length, value.length);
      while (p < m && old[p] === value[p]) p++;
      let corrected = state.corrected;
      for (let i = p; i < old.length; i++) if (old[i] !== passage[i]) corrected++;

      // Remember every position that ever received a wrong keystroke.
      let errorPositions = state.errorPositions;
      for (let i = p; i < value.length; i++) {
        if (value[i] !== passage[i] && !errorPositions.includes(i)) {
          if (errorPositions === state.errorPositions) errorPositions = [...errorPositions];
          errorPositions.push(i);
        }
      }

      let { status, startTime } = state;
      if (status === 'idle') {
        if (value.length === 0) return state;
        status = 'running';
        startTime = action.now; // the timer starts with the first keystroke
      }

      const next: TestState = { ...state, typed: value, corrected, errorPositions, status, startTime, now: action.now };
      if (settings.testType === 'words' && value.length >= passage.length) return finish(next, action.now);
      return next;
    }
  }
}

const settingsKey = (s: TestSettings) => `${s.testType}|${s.duration}|${s.wordCount}|${s.mode}|${s.difficulty}`;

/**
 * Where passages come from. The main test uses the default word generator; other pages
 * (e.g. Letter Practice) plug in their own. Changing `key` starts a fresh test.
 */
export interface PassageSource {
  key: string;
  generate: (settings: TestSettings) => string;
  /** Extra text (starting with a space) for timed tests that are running out of passage. */
  extend: (settings: TestSettings) => string;
}

const DEFAULT_SOURCE: PassageSource = { key: 'default', generate: generatePassage, extend: generateExtension };

export interface LiveInfo {
  stats: TypingStats;
  elapsedMs: number;
  /** Seconds left in a timed test, or null in word-count mode. */
  remainingSec: number | null;
  wordsTyped: number;
  wordsTotal: number;
}

export function useTypingTest(settings: TestSettings, source: PassageSource = DEFAULT_SOURCE) {
  const [state, dispatch] = useReducer(testReducer, settings, (s) => initialState(s, source.generate(s)));
  const sourceRef = useRef(source);
  sourceRef.current = source;

  // Any settings (or source) change starts a fresh test with a new passage.
  const lastKey = useRef(settingsKey(settings) + '#' + source.key);
  useEffect(() => {
    const key = settingsKey(settings) + '#' + source.key;
    if (key === lastKey.current) return;
    lastKey.current = key;
    dispatch({ type: 'reset', settings, passage: sourceRef.current.generate(settings) });
  }, [settings, source.key]);

  // Clock: ticks while the test is running.
  useEffect(() => {
    if (state.status !== 'running') return;
    const id = window.setInterval(() => dispatch({ type: 'tick', now: Date.now() }), 100);
    return () => window.clearInterval(id);
  }, [state.status]);

  // Timed tests never run out of text: append more when the typist gets close to the end.
  useEffect(() => {
    if (state.settings.testType !== 'time' || state.status === 'finished') return;
    if (state.passage.length - state.typed.length < 200) {
      dispatch({ type: 'extend', text: sourceRef.current.extend(state.settings) });
    }
  }, [state.typed.length, state.passage.length, state.settings, state.status]);

  const input = useCallback((value: string) => dispatch({ type: 'input', value, now: Date.now() }), []);
  const restart = useCallback(
    () => dispatch({ type: 'reset', settings: state.settings, passage: state.passage }),
    [state.settings, state.passage],
  );
  const newPassage = useCallback(
    () => dispatch({ type: 'reset', settings: state.settings, passage: sourceRef.current.generate(state.settings) }),
    [state.settings],
  );

  const live: LiveInfo = useMemo(() => {
    const elapsedMs =
      state.status === 'finished' && state.result
        ? state.result.durationSec * 1000
        : state.status === 'running' && state.startTime !== null
          ? Math.max(0, state.now - state.startTime)
          : 0;
    // Very early in a test a couple of keystrokes would give absurd WPM values; wait a second.
    const stats = computeStats(countChars(state.typed, state.passage), state.corrected, elapsedMs < 1000 ? 0 : elapsedMs);
    const remainingSec =
      state.settings.testType === 'time' ? Math.max(0, state.settings.duration - elapsedMs / 1000) : null;
    const wordsTotal = state.settings.testType === 'words' ? state.settings.wordCount : 0;
    // Completed words = spaces typed so far (the last word completes when the test ends).
    const wordsTyped =
      state.status === 'finished' ? wordsTotal : state.typed.length - state.typed.replaceAll(' ', '').length;
    return { stats, elapsedMs, remainingSec, wordsTyped, wordsTotal };
  }, [state]);

  return { state, live, input, restart, newPassage };
}
