export interface CharCounts {
  /** Characters in the typed text that match the passage. */
  correct: number;
  /** Characters in the typed text that do not match the passage. */
  incorrect: number;
}

export function countChars(typed: string, passage: string): CharCounts {
  let correct = 0;
  let incorrect = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === passage[i]) correct++;
    else incorrect++;
  }
  return { correct, incorrect };
}

export interface TypingStats {
  wpm: number;
  cpm: number;
  accuracy: number; // 0–100
  correct: number;
  incorrect: number;
  total: number;
}

/**
 * Statistics for a test.
 *
 * - correct   = characters currently typed correctly
 * - incorrect = wrong characters still in the text + mistakes that were fixed with backspace
 *               (a fixed mistake still counts against accuracy)
 * - total     = correct + incorrect
 * - WPM       = (correct / 5) / minutes
 * - CPM       = correct / minutes
 * - accuracy  = correct / total × 100
 */
export function computeStats(counts: CharCounts, correctedErrors: number, elapsedMs: number): TypingStats {
  const correct = counts.correct;
  const incorrect = counts.incorrect + correctedErrors;
  const total = correct + incorrect;
  const minutes = elapsedMs / 60000;
  const wpm = minutes > 0 ? correct / 5 / minutes : 0;
  const cpm = minutes > 0 ? correct / minutes : 0;
  const accuracy = total > 0 ? (correct / total) * 100 : 0;
  return { wpm, cpm, accuracy, correct, incorrect, total };
}

export interface PerformanceMessage {
  title: string;
  detail: string;
}

export function performanceMessage(wpm: number): PerformanceMessage {
  const w = Math.round(wpm);
  if (w < 20) return { title: 'Keep practicing', detail: 'Focus on accuracy first. Speed follows naturally once your fingers know where the keys are.' };
  if (w <= 35) return { title: 'Good start', detail: 'You are building a solid base. Try to keep your eyes on the screen, not the keyboard.' };
  if (w <= 50) return { title: 'Improving', detail: 'That is around average typing speed. Short daily sessions will push you higher.' };
  if (w <= 70) return { title: 'Very good', detail: 'You type faster than most people. Keep your rhythm steady and your error rate low.' };
  if (w <= 90) return { title: 'Excellent', detail: 'This is professional-level speed. Challenge yourself with harder modes.' };
  return { title: 'Outstanding', detail: 'Elite typing speed. Try advanced punctuation to keep growing.' };
}
