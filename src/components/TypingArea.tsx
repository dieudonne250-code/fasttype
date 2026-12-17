import { memo, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import type { TestStatus } from '../hooks/useTypingTest';

interface WordProps {
  /** The word plus its trailing space (if any). */
  text: string;
  start: number;
  /** What the user typed for this word's character range. */
  typedSlice: string;
  /** Lowercase target letter to highlight, if any. */
  highlight?: string;
}

// Target letters keep an accent underline in every state, so they stay recognisable
// without hiding the green/red correct/incorrect colours.
const TARGET = 'underline decoration-accent decoration-2 underline-offset-[5px]';

/** One word. Memoised so a keystroke only re-renders the words whose typed slice changed. */
const Word = memo(function Word({ text, start, typedSlice, highlight }: WordProps) {
  return (
    <span className="inline-block whitespace-pre">
      {Array.from(text, (ch, i) => {
        const typed = i < typedSlice.length;
        const ok = typed && typedSlice[i] === ch;
        const isSpace = ch === ' ';
        const isTarget = highlight !== undefined && ch.toLowerCase() === highlight;
        let cls = isTarget ? 'text-accent font-semibold' : 'text-sub';
        if (typed) cls = ok ? 'text-correct' : isSpace ? 'bg-error-bg' : 'text-error bg-error-bg rounded-[2px]';
        if (isTarget) cls += ' ' + TARGET;
        return (
          <span key={i} data-i={start + i} data-target={isTarget || undefined} className={cls}>
            {ch}
          </span>
        );
      })}
    </span>
  );
});

interface Props {
  passage: string;
  typed: string;
  status: TestStatus;
  focused: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onInput: (value: string) => void;
  onFocusChange: (focused: boolean) => void;
  onTab: () => void;
  highlight?: string;
}

const VISIBLE_LINES = 3;

export default function TypingArea({ passage, typed, status, focused, inputRef, onInput, onFocusChange, onTab, highlight }: Props) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [caret, setCaret] = useState({ left: 0, top: 0, height: 0 });
  const [offset, setOffset] = useState(0);
  const [lineHeight, setLineHeight] = useState(0);

  // Split once per passage into words that each carry their trailing space.
  const words = useMemo(() => {
    const out: { text: string; start: number }[] = [];
    let start = 0;
    const parts = passage.split(' ');
    parts.forEach((w, idx) => {
      const text = idx < parts.length - 1 ? w + ' ' : w;
      out.push({ text, start });
      start += text.length;
    });
    return out;
  }, [passage]);

  // Position the caret and scroll so the current line stays visible (as the 2nd of 3 lines).
  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const measure = () => {
      const atEnd = typed.length >= passage.length;
      const idx = atEnd ? passage.length - 1 : typed.length;
      const el = inner.querySelector<HTMLElement>(`[data-i="${idx}"]`);
      if (!el) return;
      // Chars sit inside inline-block word spans; offsetParent is the (relative) inner container.
      const left = el.offsetLeft + (atEnd ? el.offsetWidth : 0);
      const top = el.offsetTop;
      const h = el.offsetHeight;
      const lh = (el.parentElement?.offsetHeight ?? h) || h;
      setCaret({ left, top, height: h });
      setLineHeight(lh);
      setOffset(Math.max(0, top - lh));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [typed.length, passage]);

  const blinking = status === 'idle';

  return (
    <div
      className="relative cursor-text select-none"
      onMouseDown={(e) => {
        e.preventDefault();
        inputRef.current?.focus();
      }}
    >
      <input
        ref={inputRef}
        aria-label="Type the passage here"
        className="absolute left-0 top-0 h-px w-px opacity-0"
        value={typed}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        inputMode="text"
        disabled={status === 'finished'}
        onChange={(e) => onInput(e.target.value)}
        onPaste={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
        onKeyDown={(e) => {
          if (e.key === 'Tab') {
            e.preventDefault();
            onTab();
          }
          // Keep the caret at the end: arrow keys / Home would desync the hidden input.
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) e.preventDefault();
        }}
        onSelect={(e) => {
          const t = e.currentTarget;
          if (t.selectionStart !== t.value.length) t.setSelectionRange(t.value.length, t.value.length);
        }}
      />

      <div
        className="relative overflow-hidden text-[1.35rem] leading-[1.6] sm:text-2xl md:text-[1.7rem]"
        style={{ height: lineHeight ? lineHeight * VISIBLE_LINES : `${1.6 * VISIBLE_LINES}em` }}
        aria-hidden="true"
      >
        <div
          ref={innerRef}
          className={`relative transition-[transform,filter,opacity] duration-200 ${focused ? '' : 'opacity-40 blur-[3px]'}`}
          style={{ transform: `translateY(-${offset}px)` }}
        >
          {words.map((w) => (
            <Word
              key={w.start}
              text={w.text}
              start={w.start}
              typedSlice={typed.slice(w.start, w.start + w.text.length)}
              highlight={highlight}
            />
          ))}
          <span
            className={`absolute w-[2.5px] rounded-full bg-accent transition-[left,top] duration-100 ease-out ${blinking ? 'caret-blink' : ''}`}
            style={{ left: caret.left - 1, top: caret.top + caret.height * 0.12, height: caret.height * 0.76 }}
          />
        </div>
      </div>

      {!focused && status !== 'finished' && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-main sm:text-base">
          <span className="rounded-md bg-surface/90 px-4 py-2 shadow">Click here or press any key to focus</span>
        </div>
      )}
    </div>
  );
}
