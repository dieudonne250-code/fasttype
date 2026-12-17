import { useMemo, useState, type PointerEvent } from 'react';
import { DIFFICULTY_LABELS, MODE_LABELS, type TestResult } from '../lib/types';

interface Props {
  history: TestResult[];
  onClear: () => void;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg bg-surface px-3 py-3">
      <div className="text-[0.65rem] uppercase tracking-wider text-sub">{label}</div>
      <div className="mt-1 text-2xl tabular-nums text-main">{value}</div>
      {hint && <div className="mt-0.5 text-xs text-sub">{hint}</div>}
    </div>
  );
}

const CHART_POINTS = 50;

/** Line chart of WPM per test (one series, accent colour, crosshair + tooltip on hover). */
function WpmChart({ data }: { data: TestResult[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640;
  const H = 200;
  const pad = { l: 34, r: 12, t: 12, b: 24 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;

  const maxWpm = Math.max(20, ...data.map((d) => d.wpm));
  const top = Math.ceil(maxWpm / 20) * 20;
  const ticks = Array.from({ length: top / 20 + 1 }, (_, i) => i * 20).filter((t, _, a) => a.length <= 6 || t % 40 === 0);
  const x = (i: number) => pad.l + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw);
  const y = (v: number) => pad.t + ih - (v / top) * ih;
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.wpm).toFixed(1)}`).join(' ');

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    if (data.length === 1) return setHover(0);
    const i = Math.round(((px - pad.l) / iw) * (data.length - 1));
    setHover(Math.min(data.length - 1, Math.max(0, i)));
  };

  const h = hover !== null ? data[hover] : null;
  const tipLeftPct = hover !== null ? (x(hover) / W) * 100 : 0;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-none"
        role="img"
        aria-label={`WPM over your last ${data.length} tests`}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--c-border)" strokeWidth={1} />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" fontSize={10} fill="var(--c-sub)">
              {t}
            </text>
          </g>
        ))}
        <text x={pad.l} y={H - 6} fontSize={10} fill="var(--c-sub)">
          older
        </text>
        <text x={W - pad.r} y={H - 6} fontSize={10} fill="var(--c-sub)" textAnchor="end">
          latest
        </text>
        {hover !== null && (
          <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} stroke="var(--c-sub)" strokeWidth={1} strokeDasharray="3 3" />
        )}
        <path d={path} fill="none" stroke="var(--c-accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (
          <circle
            key={d.id}
            cx={x(i)}
            cy={y(d.wpm)}
            r={hover === i ? 5 : data.length > 25 ? 0 : 3}
            fill="var(--c-accent)"
            stroke="var(--c-surface)"
            strokeWidth={2}
          />
        ))}
      </svg>
      {h && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-raised px-2.5 py-1.5 text-xs shadow-lg"
          style={{ left: `clamp(70px, ${tipLeftPct}%, calc(100% - 70px))` }}
        >
          <div className="text-main">
            <span className="font-semibold">{Math.round(h.wpm)} wpm</span> · {Math.round(h.accuracy)}%
          </div>
          <div className="text-sub">
            {new Date(h.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ·{' '}
            {h.testType === 'time' ? `${h.target}s` : `${h.target} words`} · {MODE_LABELS[h.mode].toLowerCase()}
          </div>
        </div>
      )}
    </div>
  );
}

export default function HistoryPanel({ history, onClear }: Props) {
  const [showTable, setShowTable] = useState(false);

  const summary = useMemo(() => {
    const wpms = history.map((r) => r.wpm);
    const best = Math.max(0, ...wpms);
    // Improvement: average of the latest 5 tests vs. the first 5.
    let improvement: number | null = null;
    if (history.length >= 4) {
      const n = Math.min(5, Math.floor(history.length / 2));
      improvement = avg(wpms.slice(-n)) - avg(wpms.slice(0, n));
    }
    return { best, avgWpm: avg(wpms), avgAcc: avg(history.map((r) => r.accuracy)), improvement };
  }, [history]);

  const recent = history.slice(-CHART_POINTS);

  return (
    <section id="stats" aria-labelledby="stats-title" className="scroll-mt-6">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="stats-title" className="text-lg text-main">
          Your progress
        </h2>
        {history.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Delete all saved typing results from this browser?')) onClear();
            }}
            className="rounded px-2 py-1 text-xs text-sub hover:text-error focus-visible:outline-2 focus-visible:outline-accent"
          >
            clear history
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="rounded-lg bg-surface px-4 py-6 text-center text-sm text-sub">
          Finish your first test and your results will appear here. Everything is stored only in this browser.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            <Tile label="best wpm" value={String(Math.round(summary.best))} />
            <Tile label="average wpm" value={String(Math.round(summary.avgWpm))} />
            <Tile label="avg accuracy" value={`${Math.round(summary.avgAcc)}%`} />
            <Tile label="tests completed" value={String(history.length)} />
            <Tile
              label="improvement"
              value={
                summary.improvement === null
                  ? '–'
                  : `${summary.improvement >= 0 ? '+' : '−'}${Math.abs(Math.round(summary.improvement))} wpm`
              }
              hint={summary.improvement === null ? 'needs 4+ tests' : 'latest vs first tests'}
            />
          </div>

          <div className="mt-3 rounded-lg bg-surface p-3">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs text-sub">
                WPM progression · last {recent.length} test{recent.length === 1 ? '' : 's'}
              </span>
              <button
                type="button"
                onClick={() => setShowTable((s) => !s)}
                className="rounded px-2 py-0.5 text-xs text-sub hover:text-main focus-visible:outline-2 focus-visible:outline-accent"
                aria-expanded={showTable}
              >
                {showTable ? 'show chart' : 'show table'}
              </button>
            </div>
            {showTable ? (
              <div className="max-h-64 overflow-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="sticky top-0 bg-surface text-sub">
                    <tr>
                      <th className="py-1 pr-2 font-normal">date</th>
                      <th className="py-1 pr-2 font-normal">wpm</th>
                      <th className="py-1 pr-2 font-normal">acc</th>
                      <th className="py-1 pr-2 font-normal">test</th>
                      <th className="hidden py-1 pr-2 font-normal sm:table-cell">mode</th>
                      <th className="hidden py-1 font-normal sm:table-cell">difficulty</th>
                    </tr>
                  </thead>
                  <tbody className="text-main">
                    {[...recent].reverse().map((r) => (
                      <tr key={r.id} className="border-t border-line">
                        <td className="py-1 pr-2">{new Date(r.date).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}</td>
                        <td className="py-1 pr-2">{Math.round(r.wpm)}</td>
                        <td className="py-1 pr-2">{Math.round(r.accuracy)}%</td>
                        <td className="py-1 pr-2">{r.testType === 'time' ? `${r.target}s` : `${r.target}w`}</td>
                        <td className="hidden py-1 pr-2 sm:table-cell">{MODE_LABELS[r.mode]}</td>
                        <td className="hidden py-1 sm:table-cell">{DIFFICULTY_LABELS[r.difficulty]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <WpmChart data={recent} />
            )}
          </div>
        </>
      )}
    </section>
  );
}
