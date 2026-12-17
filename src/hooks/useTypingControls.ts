import { useCallback, useEffect, useRef, useState } from 'react';
import { playKeySound } from '../lib/sound';
import type { TestStatus } from './useTypingTest';

interface Options {
  status: TestStatus;
  passage: string;
  typed: string;
  sound: boolean;
  input: (value: string) => void;
  newPassage: () => void;
}

/**
 * Keyboard behaviour shared by every typing page: auto-focus a fresh test, "type anywhere"
 * focusing, Esc for a new passage, and optional key sounds.
 */
export function useTypingControls({ status, passage, typed, sound, input, newPassage }: Options) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const focusInput = useCallback(() => inputRef.current?.focus(), []);

  // Whenever a fresh test is ready, put the keyboard focus straight into it.
  // (Unless the user is busy in another text field, such as the Letter Practice letter box.)
  useEffect(() => {
    if (status !== 'idle') return;
    const active = document.activeElement as HTMLElement | null;
    const inOtherField = active && active !== inputRef.current && ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName);
    if (!inOtherField) focusInput();
  }, [status, passage, focusInput]);

  const handleInput = useCallback(
    (value: string) => {
      if (sound && value.length > typed.length && status !== 'finished') {
        const i = value.length - 1;
        playKeySound(value[i] !== passage[i]);
      }
      input(value);
    },
    [sound, typed.length, status, passage, input],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const inOtherField = target !== inputRef.current && (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT');
      if (e.key === 'Escape') {
        if (inOtherField) return;
        e.preventDefault();
        newPassage();
        return;
      }
      if (status === 'finished' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (target === inputRef.current || inOtherField) return;
      if ((tag === 'BUTTON' || tag === 'A') && (e.key === 'Enter' || e.key === ' ')) return;
      // A printable key: move focus to the typing input so this keystroke lands there.
      if (e.key.length === 1) focusInput();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, newPassage, focusInput]);

  return { inputRef, focused, setFocused, handleInput, focusInput };
}
