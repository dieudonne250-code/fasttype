import type { ReactNode } from 'react';
import {
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  MODE_LABELS,
  MODES,
  TIME_OPTIONS,
  WORD_OPTIONS,
  type TestSettings,
} from '../lib/types';

interface Props {
  settings: TestSettings;
  onChange: (patch: Partial<TestSettings>) => void;
  dimmed: boolean;
  flash: boolean;
  /** Letter Practice shortcut shown at the start of the bar (lowercase letter + handler). */
  letterPractice?: { letter: string; onOpen: () => void };
}

export function Pill({ active, onClick, children, title }: { active: boolean; onClick: () => void; children: ReactNode; title?: string }) {
  return (
    <button
      type="button"
      title={title}
      aria-pressed={active}
      // Keep keyboard focus in the typing area when clicking settings with a mouse.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`rounded-md px-2.5 py-1.5 text-xs transition-colors sm:text-sm focus-visible:outline-2 focus-visible:outline-accent ${
        active ? 'text-accent' : 'text-sub hover:text-main'
      }`}
    >
      {children}
    </button>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center justify-center">
      {children}
    </div>
  );
}

export const Divider = () => <span className="mx-1 hidden h-5 w-[3px] rounded bg-bg sm:inline-block" aria-hidden="true" />;

export default function SettingsBar({ settings, onChange, dimmed, flash, letterPractice }: Props) {
  const { testType, duration, wordCount, mode, difficulty } = settings;
  return (
    <div
      id="settings"
      className={`mx-auto flex max-w-full flex-wrap items-center justify-center gap-y-1 rounded-lg bg-surface px-2 py-1.5 transition-opacity duration-300 ${
        dimmed ? 'opacity-30 hover:opacity-100 focus-within:opacity-100' : ''
      } ${flash ? 'flash' : ''}`}
    >
      {letterPractice && (
        <>
          <Group label="Letter practice">
            <Pill
              active={false}
              onClick={letterPractice.onOpen}
              title={`Letter practice: train the letter "${letterPractice.letter}"`}
            >
              <span className="font-semibold text-accent underline decoration-accent decoration-2 underline-offset-4">
                {letterPractice.letter}
              </span>
              <span className="sr-only"> (open Letter Practice)</span>
            </Pill>
          </Group>
          <Divider />
        </>
      )}
      <Group label="Typing mode">
        {MODES.map((m) => (
          <Pill key={m} active={mode === m} onClick={() => onChange({ mode: m })}>
            {m === 'basic' ? 'abc' : m === 'punctuation' ? '@ punctuation' : 'Aa capitals'}
            <span className="sr-only"> ({MODE_LABELS[m]})</span>
          </Pill>
        ))}
      </Group>
      <Divider />
      <Group label="Test type">
        <Pill active={testType === 'time'} onClick={() => onChange({ testType: 'time' })}>
          time
        </Pill>
        <Pill active={testType === 'words'} onClick={() => onChange({ testType: 'words' })}>
          words
        </Pill>
      </Group>
      <Divider />
      <Group label={testType === 'time' ? 'Duration in seconds' : 'Number of words'}>
        {testType === 'time'
          ? TIME_OPTIONS.map((t) => (
              <Pill key={t} active={duration === t} onClick={() => onChange({ duration: t })} title={`${t} seconds`}>
                {t}s
              </Pill>
            ))
          : WORD_OPTIONS.map((w) => (
              <Pill key={w} active={wordCount === w} onClick={() => onChange({ wordCount: w })} title={`${w} words`}>
                {w}
              </Pill>
            ))}
      </Group>
      <Divider />
      <Group label="Difficulty">
        {DIFFICULTIES.map((d) => (
          <Pill key={d} active={difficulty === d} onClick={() => onChange({ difficulty: d })}>
            {DIFFICULTY_LABELS[d].toLowerCase()}
          </Pill>
        ))}
      </Group>
    </div>
  );
}
