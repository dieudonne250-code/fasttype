// Word lists used to generate practice passages.
// All entries are lowercase, letters only. Proper nouns and contractions live in their own lists.

export const BEGINNER_WORDS = [
  'the', 'and', 'you', 'that', 'was', 'for', 'are', 'with', 'his', 'they', 'one', 'have', 'this', 'from',
  'had', 'not', 'but', 'what', 'all', 'were', 'when', 'can', 'said', 'there', 'use', 'each', 'which',
  'she', 'how', 'their', 'will', 'other', 'about', 'out', 'many', 'then', 'them', 'these', 'some', 'her',
  'would', 'make', 'like', 'him', 'into', 'time', 'has', 'look', 'two', 'more', 'write', 'see', 'number',
  'way', 'could', 'people', 'than', 'first', 'water', 'been', 'call', 'who', 'its', 'now', 'find', 'long',
  'down', 'day', 'did', 'get', 'come', 'made', 'may', 'part', 'over', 'new', 'sound', 'take', 'only',
  'little', 'work', 'know', 'place', 'year', 'live', 'back', 'give', 'most', 'very', 'after', 'thing',
  'our', 'just', 'name', 'good', 'man', 'think', 'say', 'great', 'where', 'help', 'through', 'much',
  'before', 'line', 'right', 'too', 'mean', 'old', 'any', 'same', 'tell', 'boy', 'follow', 'came', 'want',
  'show', 'also', 'around', 'form', 'three', 'small', 'set', 'put', 'end', 'does', 'another', 'well',
  'large', 'must', 'big', 'even', 'such', 'because', 'turn', 'here', 'why', 'ask', 'went', 'men', 'read',
  'need', 'land', 'different', 'home', 'move', 'try', 'kind', 'hand', 'picture', 'again', 'change', 'off',
  'play', 'spell', 'air', 'away', 'animal', 'house', 'point', 'page', 'letter', 'mother', 'answer', 'found',
  'study', 'still', 'learn', 'should', 'world', 'high', 'every', 'near', 'add', 'food', 'between', 'own',
  'below', 'country', 'plant', 'last', 'school', 'father', 'keep', 'tree', 'never', 'start', 'city', 'earth',
  'eye', 'light', 'thought', 'head', 'under', 'story', 'saw', 'left', 'few', 'while', 'along', 'might',
  'close', 'something', 'seem', 'next', 'hard', 'open', 'example', 'begin', 'life', 'always', 'those',
  'both', 'paper', 'together', 'got', 'group', 'often', 'run', 'important', 'until', 'children', 'side',
  'feet', 'car', 'mile', 'night', 'walk', 'white', 'sea', 'began', 'grow', 'took', 'river', 'four', 'carry',
  'state', 'once', 'book', 'hear', 'stop', 'without', 'second', 'later', 'miss', 'idea', 'enough', 'eat',
  'face', 'watch', 'far', 'really', 'almost', 'let', 'above', 'girl', 'sometimes', 'mountain', 'cut',
  'young', 'talk', 'soon', 'list', 'song', 'being', 'leave', 'family', 'happy', 'friend', 'sun', 'rain',
] as const;

export const INTERMEDIATE_WORDS = [
  'remember', 'probably', 'question', 'government', 'interest', 'experience', 'national', 'possible',
  'available', 'consider', 'community', 'computer', 'continue', 'determine', 'development', 'difference',
  'education', 'information', 'knowledge', 'language', 'material', 'necessary', 'particular', 'position',
  'practice', 'president', 'pressure', 'problem', 'produce', 'program', 'provide', 'purpose', 'quality',
  'quickly', 'recognize', 'relationship', 'research', 'resource', 'response', 'science', 'security',
  'situation', 'something', 'special', 'standard', 'strategy', 'strength', 'structure', 'student', 'success',
  'suddenly', 'suggest', 'support', 'surface', 'teacher', 'technology', 'television', 'therefore', 'thousand',
  'together', 'tomorrow', 'traditional', 'training', 'understand', 'universe', 'usually', 'valuable',
  'village', 'whatever', 'without', 'yourself', 'actually', 'activity', 'addition', 'agreement', 'although',
  'analysis', 'announce', 'anything', 'approach', 'argument', 'audience', 'beautiful', 'behavior', 'believe',
  'benefit', 'between', 'building', 'business', 'campaign', 'capacity', 'category', 'challenge', 'character',
  'chemical', 'citizen', 'climate', 'collection', 'college', 'comfortable', 'commercial', 'company',
  'compare', 'complete', 'concept', 'condition', 'conference', 'contain', 'control', 'country', 'culture',
  'customer', 'decision', 'describe', 'design', 'despite', 'direction', 'discover', 'discussion', 'distance',
  'economy', 'effective', 'election', 'employee', 'energy', 'environment', 'especially', 'establish',
  'evening', 'everyone', 'evidence', 'exactly', 'explain', 'factory', 'familiar', 'favorite', 'feeling',
  'finally', 'financial', 'football', 'foreign', 'forward', 'freedom', 'general', 'generation', 'guitar',
  'hospital', 'however', 'husband', 'identify', 'imagine', 'improve', 'include', 'increase', 'industry',
  'instead', 'interview', 'journey', 'kitchen', 'leader', 'machine', 'manager', 'medical', 'meeting',
  'message', 'minute', 'morning', 'mountain', 'movement', 'natural', 'network', 'nothing', 'number',
  'official', 'operation', 'opportunity', 'organization', 'painting', 'partner', 'patient', 'perform',
  'perhaps', 'picture', 'planet', 'player', 'popular', 'population', 'positive', 'prepare', 'prevent',
  'private', 'process', 'project', 'property', 'protect', 'public', 'reality', 'realize', 'receive',
  'recently', 'reflect', 'region', 'remain', 'report', 'represent', 'require', 'restaurant', 'result',
  'scientist', 'season', 'service', 'several', 'simple', 'society', 'soldier', 'speech', 'station',
  'subject', 'summer', 'system', 'theory', 'thinking', 'travel', 'treatment', 'various', 'weather',
  'window', 'wonderful', 'writer',
] as const;

export const ADVANCED_WORDS = [
  'acknowledge', 'accommodate', 'accumulate', 'acquisition', 'administration', 'ambiguous', 'analytical',
  'anticipate', 'apparatus', 'appreciation', 'architecture', 'articulate', 'authentic', 'autonomous',
  'bureaucracy', 'catastrophe', 'circumstance', 'coincidence', 'collaborate', 'commemorate', 'comprehensive',
  'conscientious', 'consequence', 'considerable', 'contemporary', 'controversial', 'convenience',
  'correspondence', 'credibility', 'curriculum', 'deliberately', 'demonstrate', 'dependency', 'deteriorate',
  'differentiate', 'dilemma', 'discrepancy', 'disproportionate', 'distinguish', 'elaborate', 'eloquent',
  'embarrassment', 'emphasize', 'encyclopedia', 'enthusiastic', 'entrepreneur', 'equilibrium', 'equivalent',
  'exaggerate', 'exceptional', 'exhaustive', 'experimental', 'extraordinary', 'facilitate', 'fluorescent',
  'fundamental', 'guarantee', 'hierarchy', 'hypothesis', 'idiosyncratic', 'illuminate', 'immediately',
  'implementation', 'inconsistent', 'independence', 'indispensable', 'infrastructure', 'inheritance',
  'initiative', 'innovative', 'instantaneous', 'institution', 'intellectual', 'interpretation',
  'intervention', 'investigate', 'irrelevant', 'jurisdiction', 'knowledgeable', 'laboratory', 'legitimate',
  'magnificent', 'maintenance', 'manufacture', 'meticulous', 'millennium', 'miscellaneous', 'mischievous',
  'necessarily', 'negotiation', 'neighborhood', 'nevertheless', 'notwithstanding', 'occasionally',
  'occurrence', 'opportunity', 'parliament', 'perseverance', 'perspective', 'pharmaceutical',
  'phenomenon', 'philosophy', 'predominantly', 'preliminary', 'prerequisite', 'privilege', 'proficiency',
  'pronunciation', 'psychology', 'questionnaire', 'recommendation', 'rehabilitation', 'reminiscent',
  'remarkable', 'renaissance', 'representative', 'resilience', 'responsibility', 'rhythm', 'sophisticated',
  'spontaneous', 'statistical', 'substantial', 'sufficient', 'superintendent', 'surveillance', 'susceptible',
  'sustainability', 'symmetrical', 'synthesis', 'technological', 'temperament', 'temporary', 'thoroughly',
  'transformation', 'transparency', 'unprecedented', 'vulnerability', 'whereas', 'wholesome', 'zealous',
  'algorithm', 'ambitious', 'benevolent', 'cognitive', 'conjecture', 'cumulative', 'diligent', 'ephemeral',
  'eccentric', 'empirical', 'fastidious', 'gregarious', 'impeccable', 'inevitable', 'meandering',
  'nonchalant', 'obsolete', 'paradigm', 'quintessential', 'ubiquitous', 'versatile', 'whimsical',
] as const;

/** Contractions and possessives used to practise the apostrophe. */
export const APOSTROPHE_WORDS: Record<'beginner' | 'intermediate' | 'advanced', readonly string[]> = {
  beginner: ["don't", "can't", "it's", "i'm", "we're", "you're", "that's", "let's", "isn't", "didn't"],
  intermediate: [
    "wouldn't", "shouldn't", "they're", "we've", "you'll", "she's", "here's", "wasn't", "haven't",
    "teacher's", "student's", "doesn't",
  ],
  advanced: [
    "couldn't've", "mightn't", "who've", "y'all", "o'clock", "children's", "government's", "people's",
    "shouldn't", "they'd", "it'll", "nobody's",
  ],
};

/** Proper nouns for capitalization training. */
export const PROPER_NOUNS: Record<'beginner' | 'intermediate' | 'advanced', readonly string[]> = {
  beginner: [
    'Anna', 'John', 'Mary', 'Sam', 'Paris', 'Rome', 'Monday', 'Friday', 'Sunday', 'May', 'June', 'Africa',
    'Asia', 'Kenya', 'Peter', 'Grace', 'London', 'Tokyo', 'Lima', 'Nile',
  ],
  intermediate: [
    'Amelia', 'Benjamin', 'Kigali', 'Nairobi', 'Toronto', 'Berlin', 'Madrid', 'Wednesday', 'Thursday',
    'September', 'December', 'Rwanda', 'Brazil', 'Canada', 'Europe', 'Atlantic', 'Sahara', 'Amazon',
    'Christopher', 'Victoria',
  ],
  advanced: [
    'Johannesburg', 'Mediterranean', 'Kilimanjaro', 'Shakespeare', 'Copenhagen', 'Montevideo', 'Reykjavik',
    'Mozambique', 'Kazakhstan', 'Antarctica', 'Himalayas', 'Mississippi', 'Alexandria', 'Washington',
    'Tchaikovsky', 'Renaissance', 'Philadelphia', 'Zanzibar', 'Marrakesh', 'Wellington',
  ],
};

/** All-caps acronyms practise Caps Lock (intermediate/advanced only). */
export const ACRONYMS = ['NASA', 'UNESCO', 'USB', 'HTML', 'FIFA', 'NATO', 'PDF', 'GPS', 'DNA', 'CEO'] as const;
