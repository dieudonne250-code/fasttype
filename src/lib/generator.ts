import type { Difficulty, Mode, TestSettings } from './types';
import { ACRONYMS, ADVANCED_WORDS, APOSTROPHE_WORDS, BEGINNER_WORDS, INTERMEDIATE_WORDS, PROPER_NOUNS } from './words';

export type Rng = () => number;

const pick = <T,>(arr: readonly T[], rng: Rng): T => arr[Math.floor(rng() * arr.length)];
const randInt = (min: number, max: number, rng: Rng) => min + Math.floor(rng() * (max - min + 1));

/** Picks a plain lowercase word appropriate to the difficulty. */
function pickWord(difficulty: Difficulty, rng: Rng): string {
  const r = rng();
  if (difficulty === 'beginner') return pick(BEGINNER_WORDS, rng);
  if (difficulty === 'intermediate') return r < 0.6 ? pick(INTERMEDIATE_WORDS, rng) : pick(BEGINNER_WORDS, rng);
  // advanced
  if (r < 0.5) return pick(ADVANCED_WORDS, rng);
  return r < 0.8 ? pick(INTERMEDIATE_WORDS, rng) : pick(BEGINNER_WORDS, rng);
}

/** A word that is not the same as the previous one (avoids "the the"). */
function nextWord(prev: string | undefined, difficulty: Difficulty, rng: Rng): string {
  let w = pickWord(difficulty, rng);
  for (let i = 0; i < 5 && w === prev; i++) w = pickWord(difficulty, rng);
  return w;
}

const SENTENCE_LENGTH: Record<Difficulty, [number, number]> = {
  beginner: [4, 8],
  intermediate: [6, 12],
  advanced: [8, 16],
};

const PUNCT_PROB: Record<Difficulty, { comma: number; colon: number; apostrophe: number }> = {
  beginner: { comma: 0.1, colon: 0.15, apostrophe: 0.08 },
  intermediate: { comma: 0.14, colon: 0.3, apostrophe: 0.1 },
  advanced: { comma: 0.18, colon: 0.5, apostrophe: 0.12 },
};

function sentenceEnd(rng: Rng, options: readonly [string, number][]): string {
  let r = rng();
  for (const [p, w] of options) {
    if (r < w) return p;
    r -= w;
  }
  return options[0][0];
}

/** One lowercase sentence with commas, colons/semicolons, apostrophes and terminal punctuation. */
function punctuationSentence(difficulty: Difficulty, rng: Rng): string[] {
  const [min, max] = SENTENCE_LENGTH[difficulty];
  const len = randInt(min, max, rng);
  const p = PUNCT_PROB[difficulty];
  const words: string[] = [];
  for (let i = 0; i < len; i++) {
    words.push(rng() < p.apostrophe ? pick(APOSTROPHE_WORDS[difficulty], rng) : nextWord(words[i - 1], difficulty, rng));
  }
  // At most one colon or semicolon per sentence, never on the last word.
  if (len >= 5 && rng() < p.colon) {
    const at = randInt(1, len - 3, rng);
    words[at] += rng() < 0.5 ? ':' : ';';
  }
  for (let i = 0; i < len - 1; i++) {
    if (/[,:;]$/.test(words[i])) continue;
    if (rng() < p.comma) words[i] += ',';
  }
  words[len - 1] += sentenceEnd(rng, [['.', 0.6], ['?', 0.2], ['!', 0.2]]);
  return words;
}

const capitalize = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/** A sentence with a capitalised first word, proper nouns, (acronyms) and sentence-ending punctuation. */
function capitalizationSentence(difficulty: Difficulty, rng: Rng): string[] {
  const [min, max] = SENTENCE_LENGTH[difficulty];
  const len = randInt(min, max, rng);
  const properProb = { beginner: 0.15, intermediate: 0.2, advanced: 0.25 }[difficulty];
  const acronymProb = { beginner: 0, intermediate: 0.04, advanced: 0.07 }[difficulty];
  const words: string[] = [];
  for (let i = 0; i < len; i++) {
    const r = rng();
    if (r < acronymProb) words.push(pick(ACRONYMS, rng));
    else if (r < acronymProb + properProb) words.push(pick(PROPER_NOUNS[difficulty], rng));
    else words.push(nextWord(words[i - 1], difficulty, rng));
  }
  words[0] = capitalize(words[0]);
  if (difficulty === 'advanced') {
    for (let i = 1; i < len - 2; i++) if (rng() < 0.08) words[i] += ',';
  }
  const ends: [string, number][] =
    difficulty === 'beginner' ? [['.', 0.8], ['?', 0.2]] : [['.', 0.65], ['?', 0.2], ['!', 0.15]];
  words[len - 1] += sentenceEnd(rng, ends);
  return words;
}

/**
 * Generates `count` tokens (words, with any punctuation attached).
 * With `exact`, the result has exactly `count` words; a cut-off final sentence still
 * ends with terminal punctuation in the sentence-based modes.
 */
export function generateWords(count: number, mode: Mode, difficulty: Difficulty, rng: Rng = Math.random, exact = true): string[] {
  const words: string[] = [];
  if (mode === 'basic') {
    while (words.length < count) words.push(nextWord(words[words.length - 1], difficulty, rng));
    return words;
  }
  const build = mode === 'punctuation' ? punctuationSentence : capitalizationSentence;
  while (words.length < count) words.push(...build(difficulty, rng));
  if (exact && words.length > count) {
    words.length = count;
    const last = words[count - 1];
    if (!/[.?!]$/.test(last)) words[count - 1] = last.replace(/[,:;]$/, '') + '.';
  }
  return words;
}

/** Words to generate up front for a timed test: enough for 240 WPM, extended on demand. */
export const timedWordCount = (seconds: number) => Math.max(100, seconds * 4);

export function generatePassage(settings: TestSettings, rng: Rng = Math.random): string {
  const { testType, duration, wordCount, mode, difficulty } = settings;
  if (testType === 'words') return generateWords(wordCount, mode, difficulty, rng, true).join(' ');
  return generateWords(timedWordCount(duration), mode, difficulty, rng, false).join(' ');
}

/** More text to append to a timed passage (starting with the separating space). */
export function generateExtension(settings: TestSettings, rng: Rng = Math.random): string {
  return ' ' + generateWords(60, settings.mode, settings.difficulty, rng, false).join(' ');
}
