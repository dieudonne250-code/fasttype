import type { RefObject } from 'react';
import type { LiveInfo, TestStatus } from '../hooks/useTypingTest';
import LiveStats from './LiveStats';
import TypingArea from './TypingArea';

interface Props {
  live: LiveInfo;
  status: TestStatus;
  passage: string;
  typed: string;
  focused: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onInput: (value: string) => void;
  onFocusChange: (focused: boolean) => void;
  onRestart: () => void;
  onNewPassage: () => void;
  /** Lowercase letter to highlight throughout the passage (Letter Practice). */
  highlight?: string;
}

const btn =
  'rounded-md px-3 py-2 text-sm text-sub hover:bg-surface hover:text-main focus-visible:outline-2 focus-visible:outline-accent';

/** Live stats + passage + restart/new buttons: the running-test view used by every page. */
export default function TestView({ live, status, onRestart, onNewPassage, ...area }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <LiveStats live={live} status={status} />
      <TypingArea status={status} onTab={onRestart} {...area} />
      <div className="flex justify-center gap-2">
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onRestart} className={btn} title="Restart this passage (Tab)">
          ↻ restart
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onNewPassage} className={btn} title="New random passage (Esc)">
          → new passage
        </button>
      </div>
    </div>
  );
}
