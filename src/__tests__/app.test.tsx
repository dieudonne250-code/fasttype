import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

beforeAll(() => {
  // jsdom has no layout engine / ResizeObserver.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date'] });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const getInput = () => screen.getByLabelText('Type the passage here') as HTMLInputElement;
const passageText = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-i]'))
    .map((el) => el.textContent)
    .join('');

describe('FastType app', () => {
  it('colours characters green/red, shows live stats and finishes a word test', () => {
    localStorage.setItem('fasttype:settings', JSON.stringify({ testType: 'words', wordCount: 10 }));
    const { container } = render(<App />);
    const passage = passageText(container);
    expect(passage.split(' ')).toHaveLength(10);

    const wrong = passage[1] === 'x' ? 'y' : 'x';
    fireEvent.change(getInput(), { target: { value: passage[0] + wrong } });
    expect(container.querySelector('[data-i="0"]')!.className).toContain('text-correct');
    expect(container.querySelector('[data-i="1"]')!.className).toContain('text-error');
    expect(container.querySelector('[data-i="2"]')!.className).toContain('text-sub');

    // Fix the mistake and type the rest over 30 seconds.
    fireEvent.change(getInput(), { target: { value: passage[0] } });
    act(() => vi.advanceTimersByTime(30_000));
    fireEvent.change(getInput(), { target: { value: passage } });

    expect(screen.getByRole('button', { name: /try again/i })).toBeTruthy();
    const history = JSON.parse(localStorage.getItem('fasttype:history')!);
    expect(history).toHaveLength(1);
    expect(history[0].correct).toBe(passage.length);
    expect(history[0].incorrect).toBe(1);
    expect(history[0].wpm).toBeCloseTo(passage.length / 5 / 0.5, 0);
    expect(screen.getByText('tests completed')).toBeTruthy();
  });

  it('runs a 10-second timed test from the first keystroke', () => {
    localStorage.setItem('fasttype:settings', JSON.stringify({ testType: 'time', duration: 10 }));
    const { container } = render(<App />);
    act(() => vi.advanceTimersByTime(5000)); // idle time does not count
    expect(screen.getByText('10')).toBeTruthy();
    const passage = passageText(container);
    fireEvent.change(getInput(), { target: { value: passage.slice(0, 20) } });
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.getByText('6')).toBeTruthy();
    act(() => vi.advanceTimersByTime(6200));
    expect(screen.getByRole('button', { name: /try again/i })).toBeTruthy();
    const [r] = JSON.parse(localStorage.getItem('fasttype:history')!);
    expect(r.durationSec).toBe(10);
    expect(r.wpm).toBeCloseTo(20 / 5 / (10 / 60));
  });

  it('settings buttons change the passage', () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('words'));
    fireEvent.click(screen.getByText('15'));
    expect(passageText(container).split(' ')).toHaveLength(15);
    fireEvent.click(screen.getByText('@ punctuation'));
    expect(passageText(container)).toMatch(/[.?!]$/);
    fireEvent.click(screen.getByText('Aa capitals'));
    expect(passageText(container)[0]).toMatch(/[A-Z]/);
  });

  it('toggles theme and sound and persists them', () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText('Switch to light theme'));
    expect(document.documentElement.dataset.theme).toBe('light');
    fireEvent.click(screen.getByLabelText('Turn typing sound on'));
    expect(JSON.parse(localStorage.getItem('fasttype:settings')!)).toMatchObject({ theme: 'light', sound: true });
  });
});
