/**
 * Letter Practice passage generator.
 *
 * Builds grammatical English sentences from templates ("The brave farmer carried a wooden box
 * across the river.") whose slots are filled from part-of-speech word lists. Each slot prefers
 * words that contain the target letter, and several candidate sentences are generated so the one
 * that keeps the running share of target-letter words closest to ~72% can be picked.
 * Every word comes from the lists below, so passages never contain made-up letter strings.
 */
import type { TestSettings } from './types';
import type { Rng } from './generator';

// ---------------------------------------------------------------------------------------------
// Lexicon
// ---------------------------------------------------------------------------------------------

/** People and animals (singular). */
const NOUN_BEING = `rabbit farmer teacher doctor sailor baker driver brother sister mother father girl boy child friend
neighbor student artist writer painter singer dancer pilot nurse guard king queen prince princess knight hunter
fisherman gardener worker traveler stranger visitor captain soldier chef tailor judge janitor jockey juggler jester
journalist jaguar squirrel quail mosquito conqueror fox ox lynx boxer expert explorer sphinx zebra lizard wizard
citizen gazelle buzzard zookeeper chimpanzee monkey donkey turkey kitten puppy parrot pigeon penguin owl eagle falcon
hawk wolf bear deer goat sheep horse camel giraffe elephant tiger lion leopard buffalo beaver badger otter frog duck
goose swan whale dolphin crab spider beetle butterfly bee mouse cat dog cow pig hen rooster crow sparrow kangaroo
koala yak monk plumber banker lawyer mayor merchant shepherd villager cyclist swimmer runner climber keeper
grandmother grandfather uncle aunt cousin baby nephew niece waiter warrior violinist vendor voyager walrus vulture`;

/** Things that can be carried, held or used (singular). */
const NOUN_THING = `book box basket bottle bucket blanket bag ball bell bicycle boat bowl brush candle cake camera cap
chair clock coat coin cup desk drum egg envelope fan feather flag flower flute fork gift glass glove guitar hammer
hat helmet jar jacket jewel jigsaw jug kettle key kite knife ladder lamp lantern letter map mirror mug necklace
needle notebook orange pan paper pencil piano picture pillow plate pot purse radio ribbon ring rope ruler saddle
scarf shell shirt shovel spoon stone string suitcase sweater table teapot ticket towel toy trumpet umbrella vase
violin wagon wallet watch wheel whistle window quilt quiver racquet bouquet plaque axe taxi saxophone mixer
xylophone toolbox matchbox textbook mailbox puzzle pizza prize zipper blazer razor banjo journal yarn keyboard
kayak vest van oven wrench waffle walnut fiddle gem goblet gong hammock harp lemon melon mango peach pear apple
banana carrot potato tomato onion pumpkin cabbage cherry sandwich biscuit muffin pie cookie trophy parcel crayon
compass locket thimble bracelet sculpture`;

/** Places. */
const NOUN_PLACE = `river road forest garden market village city town park beach bridge harbor hill mountain valley
lake field farm house school library museum station street square kitchen office island desert jungle meadow cave
castle palace temple mosque tower stadium theater bakery hospital airport zoo plaza maze gazebo bazaar aquarium
quarry boutique junction jetty canyon cottage courtyard pond orchard vineyard volcano waterfall workshop yard
backyard dock pier kingdom highway playground hallway attic cabin barn swamp avenue boulevard wharf fountain
lighthouse greenhouse riverbank campsite lagoon`;

/** Words that fit "Every ___," */
const NOUN_TIME = `morning evening night day week weekend summer winter spring autumn Monday Tuesday Wednesday
Thursday Friday Saturday Sunday January June July holiday afternoon year month season birthday`;

/** Adjectives for people and animals. */
const ADJ_BEING = `brave happy clever kind gentle proud curious cheerful friendly honest patient polite shy young
old tired hungry busy calm eager jolly joyful jealous junior quiet quick quirky anxious excited relaxed lazy crazy
dizzy zealous puzzled wise wild lucky lonely grumpy playful sleepy sneaky nervous nimble noble smart strong swift
talented thoughtful wary witty worried youthful keen famous fearless fierce generous graceful hopeful humble little
merry mighty vigilant vivacious lively`;

/** Adjectives for things and places. */
const ADJ_THING = `big small old new bright dark heavy wooden broken empty golden silver green red blue yellow purple
orange pink brown black white round square shiny smooth rough soft hard warm cold clean dirty dusty narrow wide
deep tall tiny huge ancient modern famous beautiful strange simple plain quiet busy crowded peaceful lovely rusty
sturdy fragile precious expensive cheap frozen fuzzy hazy cozy amazing dazzling bronze jagged juicy antique unique
quaint squeaky exotic complex luxurious flexible velvet vast vivid valuable vacant wet windy wavy woolen glossy
gloomy gigantic grand fancy fresh spotless sparkling striped spotted polished painted hollow knotted ugly enormous
crooked magnificent quirky mysterious extraordinary`;

/** Transitive verbs, past tense ("… carried the box"). */
const VERB_OBJ = `carried found painted built cleaned opened fixed bought sold dropped lifted packed wrapped borrowed
shared held washed polished repaired delivered collected carved chose kept brought took made mended folded hid
grabbed examined waxed boxed juggled adjusted squeezed requested acquired organized zipped seized enjoyed
inspected noticed discovered decorated measured weighed tested checked returned removed placed pushed pulled
dragged tossed threw caught kicked knocked guarded gathered needed wanted loved liked admired studied sketched
photographed viewed valued wiped wheeled yanked unpacked unwrapped untied unlocked locked loaded lowered raised
rolled shook spotted stacked stored stitched swapped traded treasured twisted balanced buried emptied filled flipped
fetched`;

/** Intransitive verbs, past tense ("… slept near the river"). */
const VERB_SELF = `walked ran jumped waited rested slept danced sang played wandered raced hurried strolled paused laughed
sat stood swam worked studied dozed gazed relaxed exercised jogged rejoiced quarreled squeaked queued zigzagged zoomed
journeyed marched skipped climbed crawled drifted floated hiked hopped lingered lounged napped paddled read rode rowed
sailed searched shivered smiled sneezed snoozed sprinted stayed stumbled traveled trotted waded waltzed whistled
wobbled yawned galloped glided giggled knelt camped chatted cycled explored vanished ventured bathed`;

const ADVERB = `quickly quietly slowly gently bravely carefully happily proudly softly loudly eagerly calmly again
today together early swiftly boldly briskly warmly joyfully lazily jokingly anxiously excitedly expertly zealously
cozily dizzily frequently cheerfully patiently peacefully politely kindly gracefully nervously silently smoothly
steadily yesterday afterward outside upstairs downstairs nearby jauntily wearily wildly wisely gratefully hungrily
firmly fondly merrily neatly playfully sleepily tenderly thoughtfully vigorously quaintly`;

const NAMES = `Rosa Peter Maria James Jack Zara Max Alex Quinn Felix Xavier Hazel Jasmine Liam Grace Kofi Amina Bruno
Diego Fatima Yusuf Wanda Victor Olga Uma Ivan Zoe Juma Keza Pablo Beatrice Gloria Hugo Raquel Quentin Enrique
Monique Dexter Maxine Roxanne Ezra Zainab Lorenzo Julia Jamal Jonas Benjamin Kevin Vivian Yvonne Wendy Kwame Thabo
Hassan Ingrid Gabriel Oscar Sophie Ethan Nora Leo Mia Noah Aisha Kenji Yara Tobias Gwen Frederick`;

/** One-word exclamations ("Wonderful!"). */
const EXCLAIM = `amazing brilliant wonderful lovely marvelous fantastic excellent splendid terrific remarkable superb
perfect exquisite dazzling extraordinary magnificent beautiful incredible astonishing unbelievable fabulous gorgeous
joyous`;

const DETERMINER = ['the', 'a', 'this', 'that', 'her', 'his', 'our', 'their', 'your', 'my', 'every', 'each', 'one'];
const POSSESSIVE = ['her', 'his', 'our', 'their', 'your', 'my'];
const PREPOSITION = ['near', 'over', 'under', 'around', 'across', 'from', 'toward', 'through', 'beside', 'behind', 'inside', 'along', 'past', 'beyond', 'by'];

const list = (s: string) => [...new Set(s.split(/\s+/).filter(Boolean))];

export const LEXICON = {
  D: DETERMINER,
  POSS: POSSESSIVE,
  P: PREPOSITION,
  Nb: list(NOUN_BEING),
  Nt: list(NOUN_THING),
  Nl: list(NOUN_PLACE),
  Ntime: list(NOUN_TIME),
  Ab: list(ADJ_BEING),
  At: list(ADJ_THING),
  Vt: list(VERB_OBJ),
  Vi: list(VERB_SELF),
  ADV: list(ADVERB),
  NAME: list(NAMES),
  EXCL: list(EXCLAIM),
} as const;

type Slot = keyof typeof LEXICON;

/** Every word the generator can output (lowercase), plus the fixed template words. */
export const KNOWN_WORDS = new Set<string>([
  ...Object.values(LEXICON).flatMap((ws) => ws.map((w) => w.toLowerCase())),
  'an', 'was', 'and', 'together', 'every',
]);

// ---------------------------------------------------------------------------------------------
// Templates, grouped by their word count. Slot names refer to LEXICON; anything else is literal.
// A trailing comma on a token is kept in the output.
// ---------------------------------------------------------------------------------------------

const TEMPLATES: Record<number, string[]> = {
  1: ['EXCL'],
  2: ['NAME Vi'],
  3: ['NAME Vi ADV', 'D Nb Vi'],
  4: ['D Nt was At', 'NAME Vt D Nt'],
  5: ['D Ab Nb Vi ADV', 'NAME Vt D At Nt'],
  6: ['NAME Vt D At Nt ADV', 'NAME Vi P D At Nl', 'D Nl was At and At'],
  7: ['D Ab Nb Vt D At Nt', 'D Nb Vi P D At Nl'],
  8: ['Every Ntime, D Nb Vi P D Nl', 'NAME and POSS Nb Vt D Nt together', 'Every Ntime, NAME Vi P D At Nl'],
  9: ['D Nb Vt D At Nt P D Nl'],
  10: ['NAME Vt D At Nt P D At Nl ADV'],
  11: ['D Ab Nb Vt D At Nt P D At Nl'],
  12: ['D Ab Nb and D Ab Nb Vi P D Nl ADV'],
};

const TARGET_SHARE = 0.72;
const PREFER_LETTER = 0.85;
const CANDIDATES = 8;

const pick = <T,>(arr: readonly T[], rng: Rng): T => arr[Math.floor(rng() * arr.length)];

export function containsLetter(word: string, letter: string) {
  return word.toLowerCase().includes(letter);
}

interface GenState {
  letter: string;
  words: number;
  withLetter: number;
  recent: string[];
}

const letterLists = new Map<string, readonly string[]>();
function wordsWithLetter(slot: Slot, letter: string): readonly string[] {
  const key = slot + letter;
  let ws = letterLists.get(key);
  if (!ws) {
    ws = (LEXICON[slot] as readonly string[]).filter((w) => containsLetter(w, letter));
    letterLists.set(key, ws);
  }
  return ws;
}

/** Random word from `pool` that is not in `avoid`, or null if every word is excluded. */
function pickFresh(pool: readonly string[], avoid: string[], rng: Rng): string | null {
  for (let i = 0; i < 6; i++) {
    const w = pick(pool, rng);
    if (!avoid.includes(w)) return w;
  }
  const fresh = pool.filter((w) => !avoid.includes(w));
  return fresh.length ? pick(fresh, rng) : null;
}

/** `avoid`: recently used words plus the words already in the current sentence. */
function chooseWord(slot: Slot, st: GenState, avoid: string[], rng: Rng): string {
  const withL = wordsWithLetter(slot, st.letter);
  const all = LEXICON[slot] as readonly string[];
  const preferred = withL.length && rng() < PREFER_LETTER ? pickFresh(withL, avoid, rng) : null;
  // Fall back to any fresh word of the right kind; if even that fails, allow an older repeat
  // (but never the word just written).
  return preferred ?? pickFresh(all, avoid, rng) ?? pickFresh(all, avoid.slice(-1), rng) ?? pick(all, rng);
}

/** Fix "a apple" → "an apple" (and "A" at the start of a sentence). */
function fixArticles(words: string[]) {
  for (let i = 0; i < words.length - 1; i++) {
    if (words[i].toLowerCase() !== 'a') continue;
    const next = words[i + 1].toLowerCase();
    const vowelSound = (/^[aeiou]/.test(next) && !/^(uni|use|eu|one)/.test(next)) || /^(hour|honest|honor)/.test(next);
    if (vowelSound) words[i] = words[i] === 'A' ? 'An' : 'an';
  }
}

function buildSentence(template: string, st: GenState, rng: Rng): string[] {
  const out: string[] = [];
  // Never reuse a word within a sentence ("square" and "orange" are both nouns and adjectives).
  const avoid = [...st.recent];
  for (const token of template.split(' ')) {
    const comma = token.endsWith(',');
    const name = comma ? token.slice(0, -1) : token;
    let word = name in LEXICON ? chooseWord(name as Slot, st, avoid, rng) : name;
    avoid.push(word);
    if (comma) word += ',';
    out.push(word);
  }
  fixArticles(out);
  out[0] = out[0].charAt(0).toUpperCase() + out[0].slice(1);
  const last = out.length - 1;
  out[last] += template === 'EXCL' || rng() < 0.12 ? '!' : '.';
  return out;
}

const bare = (w: string) => w.replace(/[^A-Za-z]/g, '');

function pickLength(remaining: number | null, rng: Rng): number {
  if (remaining !== null && remaining <= 12) return remaining;
  const options = [5, 6, 7, 8, 9, 10, 11, 12].filter((n) => remaining === null || remaining - n >= 4);
  return pick(options, rng);
}

export type LetterStyle = 'sentences' | 'plain';

/**
 * Generates `count` words (exactly, when `exact`) of sentences rich in `letter`.
 * In 'plain' style the text is lowercased and stripped of punctuation.
 */
export function generateLetterWords(
  letter: string,
  count: number,
  style: LetterStyle = 'plain',
  rng: Rng = Math.random,
  exact = true,
): string[] {
  const l = letter.toLowerCase();
  if (!/^[a-z]$/.test(l)) throw new Error(`Not a letter: ${letter}`);
  const st: GenState = { letter: l, words: 0, withLetter: 0, recent: [] };
  const words: string[] = [];

  while (words.length < count) {
    const remaining = exact ? count - words.length : null;
    // Generate a few candidates and keep the one that brings the letter share closest to the target.
    let best: string[] = [];
    let bestScore = Infinity;
    for (let c = 0; c < CANDIDATES; c++) {
      const len = pickLength(remaining, rng);
      const sentence = buildSentence(pick(TEMPLATES[len], rng), st, rng);
      const hits = sentence.filter((w) => containsLetter(bare(w), l)).length;
      const share = (st.withLetter + hits) / (st.words + sentence.length);
      const score = Math.abs(share - TARGET_SHARE) + (share < TARGET_SHARE ? 0.02 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = sentence;
      }
    }
    for (const w of best) {
      words.push(w);
      st.words++;
      if (containsLetter(bare(w), l)) st.withLetter++;
      st.recent.push(bare(w));
    }
    if (st.recent.length > 30) st.recent.splice(0, st.recent.length - 30);
  }

  if (style === 'plain') return words.map((w) => bare(w).toLowerCase());
  return words;
}

export interface LetterSource {
  letter: string;
  style: LetterStyle;
}

export function generateLetterPassage(settings: TestSettings, src: LetterSource, rng: Rng = Math.random): string {
  if (settings.testType === 'words') return generateLetterWords(src.letter, settings.wordCount, src.style, rng, true).join(' ');
  return generateLetterWords(src.letter, Math.max(100, settings.duration * 4), src.style, rng, false).join(' ');
}

export function generateLetterExtension(src: LetterSource, rng: Rng = Math.random): string {
  return ' ' + generateLetterWords(src.letter, 60, src.style, rng, false).join(' ');
}

/** Share of words containing the letter (case-insensitive). */
export function letterShare(text: string, letter: string): number {
  const words = text.split(' ').map(bare).filter(Boolean);
  if (!words.length) return 0;
  return words.filter((w) => containsLetter(w, letter.toLowerCase())).length / words.length;
}
