import { useMemo } from 'react';
import { hardestLetters, summarizeLetters, type LetterResult } from '../lib/letterStats';

interface Props {
  history: LetterResult[];
  current: string;
  onSelect: (letter: string) => void;
  onClear: () => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/** Per-letter progress: an A–Z overview (click to practise), weakest letters, and recent sessions. */
export default function LetterHistory({ history, current, onSelect, onClear }: Props) {
  const summary = useMemo(() => summarizeLetters(history), [history]);
  const hardest = useMemo(() => hardestLetters(history), [history]);
  const recent = history.slice(-8).reverse();

  return (
    <section id="letter-history" aria-labelledby="letter-history-title">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="letter-history-title" className="text-lg text-main">
          Letter progress
        </h2>
        {history.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Delete all saved letter practice results from this browser?')) onClear();
            }}
            className="rounded px-2 py-1 text-xs text-sub hover:text-error focus-visible:outline-2 focus-visible:outline-accent"
          >
            clear history
          </button>
        )}
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-[repeat(13,minmax(0,1fr))]" role="group" aria-label="Choose a letter">
        {ALPHABET.map((L) => {
          const s = summary.get(L);
          const active = L === current;
          return (
            <button
              key={L}
              type="button"
              onClick={() => onSelect(L)}
              aria-pressed={active}
              aria-label={`${L}${s ? `, ${Math.round(s.accuracy)}% letter accuracy over ${s.sessions} session${s.sessions === 1 ? '' : 's'}` : ', not practised yet'}`}
              className={`flex flex-col items-center rounded-md px-1 pb-1.5 pt-1 transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                active ? 'bg-raised ring-1 ring-accent' : 'bg-surface hover:bg-raised'
              }`}
            >
              <span className={`text-lg ${active ? 'text-accent' : s ? 'text-main' : 'text-sub'}`}>{L}</span>
              <span className="text-[0.65rem] tabular-nums text-sub">{s && s.total > 0 ? `${Math.round(s.accuracy)}%` : '–'}</span>
              <span className="mt-1 h-[3px] w-full rounded-full bg-line" aria-hidden="true">
                {s && s.total > 0 && <span className="block h-full rounded-full bg-accent" style={{ width: `${s.accuracy}%` }} />}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-sub">Letter accuracy across all your sessions. Click any letter to practise it.</p>

      {history.length > 0 && (
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_2fr]">
          <div className="rounded-lg bg-surface px-4 py-3">
            <div className="text-[0.65rem] uppercase tracking-wider text-sub">letters to work on</div>
            {hardest.length < 2 ? (
              <p className="mt-2 text-sm text-sub">Practise a few different letters to see which ones are hardest for you.</p>
            ) : (
              <ol className="mt-2 space-y-1.5">
                {hardest.map((s) => (
                  <li key={s.letter} className="flex items-center justify-between gap-2 text-sm">
                    <button
                      type="button"
                      onClick={() => onSelect(s.letter)}
                      className="rounded bg-raised px-2 py-0.5 text-main hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      {s.letter}
                    </button>
                    <span className="tabular-nums text-sub">
                      {Math.round(s.accuracy)}% · {Math.round(s.avgWpm)} wpm · {s.sessions}×
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="overflow-x-auto rounded-lg bg-surface px-4 py-3">
            <div className="text-[0.65rem] uppercase tracking-wider text-sub">recent sessions</div>
            <table className="mt-1 w-full text-left text-xs tabular-nums">
              <thead className="text-sub">
                <tr>
                  <th className="py-1 pr-2 font-normal">letter</th>
                  <th className="py-1 pr-2 font-normal">letter acc</th>
                  <th className="py-1 pr-2 font-normal">wpm</th>
                  <th className="py-1 pr-2 font-normal">acc</th>
                  <th className="py-1 pr-2 font-normal">test</th>
                  <th className="hidden py-1 font-normal sm:table-cell">date</th>
                </tr>
              </thead>
              <tbody className="text-main">
                {recent.map((r) => (
                  <tr key={r.id} className="border-t border-line">
                    <td className="py-1 pr-2 text-accent">{r.letter}</td>
                    <td className="py-1 pr-2">
                      {r.letterCorrect}/{r.letterTotal} ({Math.round(r.letterAccuracy)}%)
                    </td>
                    <td className="py-1 pr-2">{Math.round(r.wpm)}</td>
                    <td className="py-1 pr-2">{Math.round(r.accuracy)}%</td>
                    <td className="py-1 pr-2">{r.testType === 'time' ? `${r.target}s` : `${r.target}w`}</td>
                    <td className="hidden py-1 sm:table-cell">
                      {new Date(r.date).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
