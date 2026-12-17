import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

// jsdom renders full passages slowly; these tests type through several of them.
vi.setConfig({ testTimeout: 30_000 });

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo; // Chrome returns a Promise
});

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '';
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date'] });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const typingInput = () => screen.getByLabelText('Type the passage here') as HTMLInputElement;
const letterInput = () => screen.getByLabelText('Letter to practise') as HTMLInputElement;
const passageText = (c: HTMLElement) =>
  Array.from(c.querySelectorAll<HTMLElement>('[data-i]'))
    .map((el) => el.textContent)
    .join('');

function openLetterPractice() {
  fireEvent.click(screen.getByTitle('Practise a specific letter'));
  expect(window.location.hash).toBe('#/letters');
  expect(screen.getByRole('heading', { name: 'Letter Practice' })).toBeTruthy();
}

describe('Letter Practice page', () => {
  it('navigates from the main test and back again', () => {
    render(<App />);
    expect(screen.getByText('Your progress')).toBeTruthy(); // main page
    openLetterPractice();
    fireEvent.click(screen.getByRole('button', { name: /back to typing test/i }));
    expect(screen.getByText('Your progress')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Letter Practice' })).toBeNull();
    openLetterPractice();
    fireEvent.click(screen.getByText('← typing test'));
    expect(screen.getByText('Your progress')).toBeTruthy();
  });

  it('the letter shortcut left of "abc" opens Letter Practice and shows the chosen letter', () => {
    const { container } = render(<App />);
    const bar = container.querySelector('#settings')!;
    const first = bar.querySelector('button')!;
    expect(first.textContent).toContain('r'); // default letter, before the "abc" mode button
    expect(first.title).toMatch(/letter practice/i);
    expect(bar.querySelectorAll('button')[1].textContent).toContain('abc');
    fireEvent.click(first);
    expect(window.location.hash).toBe('#/letters');
    fireEvent.change(letterInput(), { target: { value: 'Z' } });
    fireEvent.click(screen.getByRole('button', { name: /back to typing test/i }));
    expect(container.querySelector('#settings button')!.textContent).toContain('z');
  });

  it('opens directly from the URL hash (old "sentences" setting is ignored)', () => {
    localStorage.setItem('fasttype:letter-settings', JSON.stringify({ letter: 'Q', style: 'sentences' }));
    window.location.hash = '#/letters';
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Letter Practice' })).toBeTruthy();
    expect(passageText(document.body)).toMatch(/^[a-z]+( [a-z]+)*$/);
  });

  it('validates the letter box and highlights every occurrence of the target letter', () => {
    const { container } = render(<App />);
    openLetterPractice();

    fireEvent.change(letterInput(), { target: { value: '7' } });
    expect(screen.getByRole('alert').textContent).toMatch(/numbers/i);
    fireEvent.change(letterInput(), { target: { value: 'ab' } });
    expect(screen.getByRole('alert').textContent).toMatch(/one letter/i);
    fireEvent.change(letterInput(), { target: { value: '!' } });
    expect(screen.getByRole('alert')).toBeTruthy();

    for (const L of ['a', 'R', 's', 'T', 'q', 'X', 'z', 'J']) {
      fireEvent.change(letterInput(), { target: { value: L } });
      expect(screen.queryByRole('alert')).toBeNull();
      expect(screen.getByTestId('target-letter').textContent).toBe(L.toUpperCase());
      expect(screen.getByText('Your target letter:')).toBeTruthy();
      expect(passageText(container)).toMatch(/^[a-z]+( [a-z]+)*$/); // words only: no capitals or punctuation

      const chars = Array.from(container.querySelectorAll<HTMLElement>('[data-i]'));
      const targets = chars.filter((el) => el.dataset.target);
      const expected = chars.filter((el) => el.textContent!.toLowerCase() === L.toLowerCase());
      expect(targets.length).toBeGreaterThan(0);
      expect(targets).toEqual(expected);
      for (const el of targets) expect(el.className).toContain('text-accent');
      for (const el of chars.filter((e) => !e.dataset.target)) expect(el.className).not.toContain('decoration-accent');
    }
  });

  it('keeps green/red feedback on target letters while typing', () => {
    const { container } = render(<App />);
    openLetterPractice();
    fireEvent.change(letterInput(), { target: { value: 'r' } });
    const passage = passageText(container);
    const firstR = [...passage].findIndex((c) => c.toLowerCase() === 'r');
    const typed = passage.slice(0, firstR) + (passage[firstR] === 'r' ? 'x' : 'y');
    fireEvent.change(typingInput(), { target: { value: typed } });
    const el = container.querySelector<HTMLElement>(`[data-i="${firstR}"]`)!;
    expect(el.className).toContain('text-error');
    expect(el.className).toContain('decoration-accent'); // still marked as a target letter
    if (firstR > 0) expect(container.querySelector(`[data-i="0"]`)!.className).toContain('text-correct');
  });

  it('runs a 10-word exercise and shows the letter analysis', () => {
    const { container } = render(<App />);
    openLetterPractice();
    fireEvent.change(letterInput(), { target: { value: 'z' } });
    fireEvent.click(screen.getByTitle('10 words'));
    const passage = passageText(container);
    expect(passage.split(' ')).toHaveLength(10);

    // Make exactly one mistake on the first Z, fix it, then finish.
    const zIdx = [...passage].findIndex((c) => c.toLowerCase() === 'z');
    fireEvent.change(typingInput(), { target: { value: passage.slice(0, zIdx) + '#' } });
    fireEvent.change(typingInput(), { target: { value: passage.slice(0, zIdx) } });
    act(() => vi.advanceTimersByTime(20_000));
    fireEvent.change(typingInput(), { target: { value: passage } });

    const analysis = screen.getByTestId('letter-analysis');
    const zCount = [...passage].filter((c) => c.toLowerCase() === 'z').length;
    expect(analysis.textContent).toContain(`total target letters${zCount}`);
    expect(analysis.textContent).toContain(`correctly typed${zCount - 1}`);
    expect(analysis.textContent).toContain('incorrectly typed1');
    expect(analysis.textContent).toContain(`${(((zCount - 1) / zCount) * 100).toFixed(2)}%`);

    const saved = JSON.parse(localStorage.getItem('fasttype:letter-history')!);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ letter: 'Z', letterTotal: zCount, letterCorrect: zCount - 1, letterIncorrect: 1 });
    // The main test's history is untouched.
    expect(localStorage.getItem('fasttype:history')).toBeNull();
    // The letter shows up in the A–Z progress grid.
    expect(screen.getByRole('button', { name: /^Z, \d+% letter accuracy over 1 session$/ })).toBeTruthy();
  });

  it.each([15, 30, 60])('a %is timed exercise counts down from the first keystroke', (t) => {
    const { container } = render(<App />);
    openLetterPractice();
    fireEvent.click(screen.getByTitle(`${t} seconds`));
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText(String(t))).toBeTruthy();
    fireEvent.change(typingInput(), { target: { value: passageText(container).slice(0, 10) } });
    act(() => vi.advanceTimersByTime(t * 1000 + 200));
    expect(screen.getByTestId('letter-analysis')).toBeTruthy();
    const [r] = JSON.parse(localStorage.getItem('fasttype:letter-history')!);
    expect(r.durationSec).toBe(t);
  });

  it('clicking a letter in the progress grid switches the target letter', () => {
    render(<App />);
    openLetterPractice();
    fireEvent.click(screen.getByRole('button', { name: /^Q, not practised yet$/ }));
    expect(screen.getByTestId('target-letter').textContent).toBe('Q');
  });
});
