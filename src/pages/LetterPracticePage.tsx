import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ErrorBoundary from '../components/ErrorBoundary';
import LetterHistory from '../components/LetterHistory';
import ResultsScreen from '../components/ResultsScreen';
import { Divider, Pill } from '../components/SettingsBar';
import TestView from '../components/TestView';
import { useTypingControls } from '../hooks/useTypingControls';
import { useTypingTest, type PassageSource } from '../hooks/useTypingTest';
import { generateLetterExtension, generateLetterPassage } from '../lib/letterGenerator';
import { computeLetterStats, type LetterResult, type LetterStats } from '../lib/letterStats';
import {
  addLetterResult,
  clearLetterHistory,
  LETTER_TIME_OPTIONS,
  LETTER_WORD_OPTIONS,
  loadLetterHistory,
  loadLetterSettings,
  saveLetterSettings,
  type LetterSettings,
} from '../lib/storage';
import type { TestSettings } from '../lib/types';

interface Props {
  sound: boolean;
  registerNewPassage: (fn: (() => void) | null) => void;
  onBack: () => void;
}

/** Accepts exactly one English letter (either case) and normalises it to uppercase. */
export function parseLetter(raw: string): { letter: string } | { error: string } | null {
  const v = raw.trim();
  if (v === '') return null;
  if (/^[a-z]$/i.test(v)) return { letter: v.toUpperCase() };
  if (/\d/.test(v)) return { error: 'Numbers are not allowed. Enter one letter from A to Z.' };
  if (v.length > 1 && /^[a-z]+$/i.test(v)) return { error: 'Only one letter at a time, please.' };
  return { error: 'Enter one English letter from A to Z.' };
}

function LetterAnalysis({ letter, stats, timed, wpm, accuracy }: { letter: string; stats: LetterStats; timed: boolean; wpm: number; accuracy: number }) {
  const rows: [string, string, string?][] = [
    ['total target letters', String(stats.total)],
    ['correctly typed', String(stats.correct), 'text-correct'],
    ['incorrectly typed', String(stats.incorrect), 'text-error'],
    ['target-letter accuracy', stats.total ? `${stats.accuracy.toFixed(2)}%` : '–'],
    ['overall speed', `${Math.round(wpm)} wpm`],
    ['overall accuracy', `${Math.round(accuracy)}%`],
  ];
  return (
    <div className="mt-4 rounded-lg border border-line bg-surface px-4 py-3" data-testid="letter-analysis">
      <div className="mb-2 flex flex-wrap items-baseline gap-x-3">
        <span className="text-main">
          Target letter: <span className="text-xl font-semibold text-accent">{letter}</span>
        </span>
        <span className="text-xs text-sub">
          {timed ? 'counted over the part of the passage you reached' : 'counted over the whole passage'} · a letter
          fixed with backspace counts as incorrect
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
        {rows.map(([label, value, tone]) => (
          <div key={label} className="flex justify-between gap-2 border-b border-line py-1">
            <dt className="text-sub">{label}</dt>
            <dd className={`tabular-nums ${tone ?? 'text-main'}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function LetterPracticePage({ sound, registerNewPassage, onBack }: Props) {
  const [ls, setLs] = useState<LetterSettings>(loadLetterSettings);
  const [draft, setDraft] = useState(ls.letter);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<LetterResult[]>(loadLetterHistory);
  const [flash, setFlash] = useState(false);
  const letterInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveLetterSettings(ls);
  }, [ls]);
  const update = (patch: Partial<LetterSettings>) => setLs((s) => ({ ...s, ...patch }));

  const lower = ls.letter.toLowerCase();
  const testSettings: TestSettings = useMemo(
    () => ({ testType: ls.testType, duration: ls.duration, wordCount: ls.wordCount, mode: 'basic', difficulty: 'beginner' }),
    [ls.testType, ls.duration, ls.wordCount],
  );
  const source: PassageSource = useMemo(() => {
    const src = { letter: ls.letter, style: ls.style };
    return {
      key: `${ls.letter}|${ls.style}`,
      generate: (s) => generateLetterPassage(s, src),
      extend: () => generateLetterExtension(src),
    };
  }, [ls.letter, ls.style]);

  // Same typing engine and controls as the main test, with the letter-rich passage source plugged in.
  const { state, live, input, restart, newPassage } = useTypingTest(testSettings, source);
  const { status, passage, typed, result, errorPositions } = state;
  const { inputRef, focused, setFocused, handleInput, focusInput } = useTypingControls({ status, passage, typed, sound, input, newPassage });

  useEffect(() => {
    registerNewPassage(newPassage);
    return () => registerNewPassage(null);
  }, [registerNewPassage, newPassage]);

  const letterStats = useMemo(
    () => computeLetterStats(passage, typed, errorPositions, ls.letter),
    [passage, typed, errorPositions, ls.letter],
  );

  // Save each finished exercise once.
  const savedIds = useRef(new Set<string>());
  useEffect(() => {
    if (!result || savedIds.current.has(result.id)) return;
    savedIds.current.add(result.id);
    if (result.total === 0) return;
    setHistory(
      addLetterResult({
        id: result.id,
        date: result.date,
        letter: ls.letter,
        style: ls.style,
        testType: result.testType,
        target: result.target,
        wpm: result.wpm,
        accuracy: result.accuracy,
        durationSec: result.durationSec,
        letterTotal: letterStats.total,
        letterCorrect: letterStats.correct,
        letterIncorrect: letterStats.incorrect,
        letterAccuracy: letterStats.accuracy,
      }),
    );
  }, [result, letterStats, ls.letter, ls.style]);

  const onDraft = (raw: string) => {
    setDraft(raw);
    const parsed = parseLetter(raw);
    if (parsed === null) return setError(null);
    if ('error' in parsed) return setError(parsed.error);
    setError(null);
    setDraft(parsed.letter);
    update({ letter: parsed.letter });
  };

  const selectLetter = (L: string) => {
    setDraft(L);
    setError(null);
    update({ letter: L });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Let the new passage render, then hand the keyboard back to the typing area.
    window.setTimeout(focusInput, 0);
  };

  const changeSettings = useCallback(() => {
    newPassage();
    setFlash(true);
    window.setTimeout(() => setFlash(false), 1300);
    letterInputRef.current?.focus();
    letterInputRef.current?.select();
  }, [newPassage]);

  return (
    <>
      <div>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-xl text-main">Letter Practice</h1>
            <p className="text-sm text-sub">Train one letter at a time with passages full of words that contain it.</p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="rounded-md bg-raised px-3 py-1.5 text-sm text-main hover:bg-line focus-visible:outline-2 focus-visible:outline-accent"
          >
            ← Back to typing test
          </button>
        </div>
      </div>

      <section
        id="letter-settings"
        aria-label="Letter practice settings"
        className={`flex flex-col items-center gap-3 rounded-lg bg-surface px-4 py-4 transition-opacity duration-300 sm:flex-row sm:justify-between ${
          status === 'running' ? 'opacity-30 hover:opacity-100 focus-within:opacity-100' : ''
        } ${flash ? 'flash' : ''}`}
      >
        <div className="flex flex-col items-center gap-1 sm:items-start">
          <label htmlFor="target-letter" className="text-xs uppercase tracking-wider text-sub">
            Letter to practise
          </label>
          <div className="flex items-center gap-3">
            <input
              id="target-letter"
              ref={letterInputRef}
              value={draft}
              onChange={(e) => onDraft(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !error) {
                  e.preventDefault();
                  focusInput();
                }
              }}
              maxLength={8}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={error !== null}
              aria-describedby="target-letter-msg"
              className={`h-12 w-14 rounded-md border bg-bg text-center text-2xl uppercase text-main outline-none focus:border-accent ${
                error ? 'border-error' : 'border-line'
              }`}
            />
            <div aria-live="polite">
              <div className="text-sm text-sub">Your target letter:</div>
              <div className="text-3xl font-semibold leading-none text-accent" data-testid="target-letter">
                {ls.letter}
              </div>
            </div>
          </div>
          <p id="target-letter-msg" className={`min-h-[1rem] text-xs ${error ? 'text-error' : 'text-sub'}`} role={error ? 'alert' : undefined}>
            {error ?? 'Type a letter A–Z, then press Enter to start.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-y-1">
          {LETTER_TIME_OPTIONS.map((t) => (
            <Pill key={t} active={ls.testType === 'time' && ls.duration === t} onClick={() => update({ testType: 'time', duration: t })} title={`${t} seconds`}>
              {t}s
            </Pill>
          ))}
          <Divider />
          {LETTER_WORD_OPTIONS.map((w) => (
            <Pill key={w} active={ls.testType === 'words' && ls.wordCount === w} onClick={() => update({ testType: 'words', wordCount: w })} title={`${w} words`}>
              {w} words
            </Pill>
          ))}
        </div>
      </section>

      <main className="flex min-h-[18rem] flex-col justify-center">
        <ErrorBoundary label="letter practice test">
          {status === 'finished' && result ? (
            <ResultsScreen
              result={result}
              isBest={false}
              onTryAgain={restart}
              onNewPassage={newPassage}
              onChangeSettings={changeSettings}
              infoTiles={[
                { label: 'target letter', value: ls.letter },
                { label: 'text', value: 'lowercase words' },
              ]}
              extra={
                <LetterAnalysis
                  letter={ls.letter}
                  stats={letterStats}
                  timed={result.testType === 'time'}
                  wpm={result.wpm}
                  accuracy={result.accuracy}
                />
              }
            />
          ) : (
            <>
              <TestView
                live={live}
                status={status}
                passage={passage}
                typed={typed}
                focused={focused}
                inputRef={inputRef}
                onInput={handleInput}
                onFocusChange={setFocused}
                onRestart={restart}
                onNewPassage={newPassage}
                highlight={lower}
              />
              <p className="mt-1 text-center text-xs text-sub" aria-live="off">
                <span className="text-accent underline decoration-2 underline-offset-4">{ls.letter}</span> so far:{' '}
                <span className="tabular-nums text-correct">{letterStats.correct}</span> correct ·{' '}
                <span className="tabular-nums text-error">{letterStats.incorrect}</span> incorrect
              </p>
            </>
          )}
        </ErrorBoundary>
      </main>

      <ErrorBoundary label="letter progress">
        <LetterHistory
          history={history}
          current={ls.letter}
          onSelect={selectLetter}
          onClear={() => {
            clearLetterHistory();
            setHistory([]);
          }}
        />
      </ErrorBoundary>
    </>
  );
}
