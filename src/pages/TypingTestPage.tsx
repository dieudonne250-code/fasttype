import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ErrorBoundary from '../components/ErrorBoundary';
import HistoryPanel from '../components/HistoryPanel';
import Instructions from '../components/Instructions';
import ResultsScreen from '../components/ResultsScreen';
import SettingsBar from '../components/SettingsBar';
import TestView from '../components/TestView';
import { useTypingControls } from '../hooks/useTypingControls';
import { useTypingTest } from '../hooks/useTypingTest';
import { addResult, clearHistory, loadHistory, loadLetterSettings } from '../lib/storage';
import type { AppSettings, TestResult, TestSettings } from '../lib/types';

interface Props {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  /** Lets the header logo start a new passage. */
  registerNewPassage: (fn: (() => void) | null) => void;
  /** Opens the Letter Practice page. */
  onOpenLetters: () => void;
}

/** The main FastType typing test. */
export default function TypingTestPage({ settings, updateSettings, registerNewPassage, onOpenLetters }: Props) {
  // The letter last chosen in Letter Practice, shown as a shortcut in the settings bar.
  const [practiceLetter] = useState(() => loadLetterSettings().letter.toLowerCase());
  const [history, setHistory] = useState<TestResult[]>(loadHistory);
  const [flashSettings, setFlashSettings] = useState(false);

  const testSettings: TestSettings = useMemo(
    () => ({
      testType: settings.testType,
      duration: settings.duration,
      wordCount: settings.wordCount,
      mode: settings.mode,
      difficulty: settings.difficulty,
    }),
    [settings.testType, settings.duration, settings.wordCount, settings.mode, settings.difficulty],
  );

  const { state, live, input, restart, newPassage } = useTypingTest(testSettings);
  const { status, passage, typed, result } = state;
  const { inputRef, focused, setFocused, handleInput } = useTypingControls({
    status,
    passage,
    typed,
    sound: settings.sound,
    input,
    newPassage,
  });

  useEffect(() => {
    registerNewPassage(newPassage);
    return () => registerNewPassage(null);
  }, [registerNewPassage, newPassage]);

  // Save each finished test once.
  const savedIds = useRef(new Set<string>());
  const [isBest, setIsBest] = useState(false);
  useEffect(() => {
    if (!result || savedIds.current.has(result.id)) return;
    savedIds.current.add(result.id);
    setIsBest(false);
    if (result.total === 0) return; // nothing typed – nothing to record
    const previous = loadHistory();
    setIsBest(previous.length > 0 && Math.round(result.wpm) > Math.round(Math.max(...previous.map((r) => r.wpm))));
    setHistory(addResult(result));
  }, [result]);

  const changeSettings = useCallback(() => {
    newPassage();
    setFlashSettings(true);
    window.setTimeout(() => setFlashSettings(false), 1300);
    document.getElementById('settings')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [newPassage]);

  return (
    <>
      <SettingsBar
        settings={testSettings}
        onChange={updateSettings}
        dimmed={status === 'running'}
        flash={flashSettings}
        letterPractice={{ letter: practiceLetter, onOpen: onOpenLetters }}
      />

      <main className="flex min-h-[18rem] flex-col justify-center">
        <ErrorBoundary label="typing test">
          {status === 'finished' && result ? (
            <ResultsScreen
              result={result}
              isBest={isBest}
              onTryAgain={restart}
              onNewPassage={newPassage}
              onChangeSettings={changeSettings}
            />
          ) : (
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
            />
          )}
        </ErrorBoundary>
      </main>

      <ErrorBoundary label="statistics">
        <HistoryPanel
          history={history}
          onClear={() => {
            clearHistory();
            setHistory([]);
          }}
        />
      </ErrorBoundary>

      <Instructions />
    </>
  );
}
