import { useEffect, useRef, type ReactNode } from 'react';
import { performanceMessage } from '../lib/stats';
import { DIFFICULTY_LABELS, MODE_LABELS, type TestResult } from '../lib/types';

interface Props {
  result: TestResult;
  isBest: boolean;
  onTryAgain: () => void;
  onNewPassage: () => void;
  onChangeSettings: () => void;
  /** Replaces the difficulty/mode tiles (e.g. Letter Practice shows the target letter instead). */
  infoTiles?: { label: string; value: string }[];
  /** Extra analysis shown under the summary. */
  extra?: ReactNode;
}

function Detail({ label, value, tone }: { label: string; value: string | number; tone?: 'correct' | 'error' }) {
  return (
    <div className="rounded-lg bg-surface px-3 py-2.5">
      <div className="text-[0.65rem] uppercase tracking-wider text-sub">{label}</div>
      <div className={`mt-0.5 text-lg tabular-nums ${tone === 'correct' ? 'text-correct' : tone === 'error' ? 'text-error' : 'text-main'}`}>
        {value}
      </div>
    </div>
  );
}

export default function ResultsScreen({ result, isBest, onTryAgain, onNewPassage, onChangeSettings, infoTiles, extra }: Props) {
  const msg = performanceMessage(result.wpm);
  const primary = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    primary.current?.focus();
  }, []);

  const testLabel = result.testType === 'time' ? `time ${result.target}s` : `words ${result.target}`;

  return (
    <section aria-labelledby="results-title" className="animate-[fadein_0.3s_ease-out]">
      <h2 id="results-title" className="sr-only">
        Test results
      </h2>
      <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
        <div className="flex justify-center gap-8 md:flex-col md:gap-4">
          <div>
            <div className="text-sm text-sub">wpm</div>
            <div className="text-6xl font-semibold tabular-nums text-accent">{Math.round(result.wpm)}</div>
          </div>
          <div>
            <div className="text-sm text-sub">accuracy</div>
            <div className="text-6xl font-semibold tabular-nums text-accent">{Math.round(result.accuracy)}%</div>
          </div>
        </div>

        <div>
          <div className="mb-4 rounded-lg border border-line bg-surface px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-semibold text-main">{msg.title}</span>
              {isBest && (
                <span className="rounded bg-accent px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase text-accent-ink">
                  new personal best
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-sub">{msg.detail}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Detail label="correct chars" value={result.correct} tone="correct" />
            <Detail label="incorrect chars" value={result.incorrect} tone="error" />
            <Detail label="total typed" value={result.total} />
            <Detail label="cpm" value={Math.round(result.cpm)} />
            <Detail label="duration" value={`${result.durationSec.toFixed(1)}s`} />
            <Detail label="test" value={testLabel} />
            {infoTiles ? (
              infoTiles.map((t) => <Detail key={t.label} label={t.label} value={t.value} />)
            ) : (
              <>
                <Detail label="difficulty" value={DIFFICULTY_LABELS[result.difficulty]} />
                <Detail label="mode" value={MODE_LABELS[result.mode]} />
              </>
            )}
          </div>
        </div>
      </div>

      {extra}

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button
          ref={primary}
          type="button"
          onClick={onTryAgain}
          className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
        >
          ↻ Try again
        </button>
        <button
          type="button"
          onClick={onNewPassage}
          className="rounded-md bg-raised px-4 py-2 text-sm text-main hover:bg-line focus-visible:outline-2 focus-visible:outline-accent"
        >
          → New passage
        </button>
        <button
          type="button"
          onClick={onChangeSettings}
          className="rounded-md bg-raised px-4 py-2 text-sm text-main hover:bg-line focus-visible:outline-2 focus-visible:outline-accent"
        >
          ⚙ Change settings
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-sub">
        <kbd className="rounded bg-raised px-1">enter</kbd> try again · <kbd className="rounded bg-raised px-1">esc</kbd> new passage
      </p>
    </section>
  );
}
