import type { LiveInfo, TestStatus } from '../hooks/useTypingTest';

interface Props {
  live: LiveInfo;
  status: TestStatus;
}

function Stat({ label, value, tone = 'main' }: { label: string; value: string | number; tone?: 'main' | 'correct' | 'error' }) {
  const color = tone === 'correct' ? 'text-correct' : tone === 'error' ? 'text-error' : 'text-main';
  return (
    <div className="flex min-w-[4.5rem] flex-col items-center">
      <span className={`text-lg tabular-nums sm:text-xl ${color}`}>{value}</span>
      <span className="text-[0.65rem] uppercase tracking-wider text-sub">{label}</span>
    </div>
  );
}

export default function LiveStats({ live, status }: Props) {
  const { stats, remainingSec, wordsTyped, wordsTotal, elapsedMs } = live;
  const started = status !== 'idle';
  const progress =
    remainingSec !== null ? String(Math.ceil(remainingSec)) : `${wordsTyped}/${wordsTotal}`;

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-baseline gap-2" aria-live="off">
        <span className="text-4xl font-semibold tabular-nums text-accent sm:text-5xl">{progress}</span>
        <span className="text-xs text-sub">
          {remainingSec !== null ? 'seconds left' : `words · ${(elapsedMs / 1000).toFixed(1)}s`}
        </span>
      </div>
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-2 sm:gap-x-5">
        <Stat label="wpm" value={started ? Math.round(stats.wpm) : 0} />
        <Stat label="cpm" value={started ? Math.round(stats.cpm) : 0} />
        <Stat label="accuracy" value={stats.total > 0 ? `${Math.round(stats.accuracy)}%` : '–'} />
        <Stat label="correct" value={stats.correct} tone="correct" />
        <Stat label="incorrect" value={stats.incorrect} tone="error" />
      </div>
    </div>
  );
}
