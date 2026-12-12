// Zero-API-key infinite question & real photograph engine for DET Prep Studio.
// Fetches fresh CC-licensed Wikimedia Commons photos and Wikipedia academic extracts
// in the background, plus endless procedural combinatorial prompts offline.

import { SCENES } from './scenes.js';
import { pickQuestionFromBank, shuffleArray } from './questions-bank.js';

const LIVE_PHOTO_TOPICS = [
  'coffee shop customer laptop', 'outdoor farmers market vegetables', 'university library students',
  'city street pedestrians walking', 'mountain hiking trail', 'beach sunset ocean waves',
  'bakery fresh bread counter', 'bicycle rider park path', 'train station platform commuters',
  'airport terminal travelers', 'office team meeting laptop', 'science laboratory microscope',
  'art museum gallery visitors', 'botanical garden greenhouse', 'bookstore shelves reading',
  'outdoor sidewalk cafe', 'kayak paddling lake', 'park walking dog', 'harbor boats pier',
  'pottery clay workshop', 'street musician guitar', 'kitchen cooking vegetables',
  'public transit city bus', 'concert stage musicians', 'gardening flowers greenhouse',
  'graduation ceremony university', 'architectural bridge river', 'autumn park walkway',
  'winter snowy street city', 'fisherman river bridge', 'bookstore table browsing',
  'restaurant chef cooking', 'soccer players field', 'university campus students',
  'subway platform metro', 'food market stall fruit', 'ceramic studio potter',
  'street food night market', 'library reading hall', 'park bench spring',
  'construction crane workers', 'florist flower shop', 'harbor marina sunset',
  'museum sculpture hall', 'urban plaza fountain', 'rooftop terrace skyline',
  'outdoor picnic park', 'carpenter woodworking workshop', 'painter studio canvas',
  'rowing boat calm lake', 'bicycle commute city', 'grocery market produce',
  'classroom lecture students', 'music rehearsal violin', 'coastal lighthouse shore',
  'mountain cabin forest', 'pedestrian crosswalk downtown', 'farmers harvest field',
  'science museum exhibit', 'tea shop cafe interior', 'city tram streetcar'
];

const WIKI_TOPICS = [
  'urban heat island', 'renewable energy', 'coral reef', 'urban forestry', 'public transport',
  'pollination ecology', 'thermohaline circulation', 'microplastics', 'hydroponics',
  'solar power', 'wind power', 'geothermal energy', 'tidal power', 'rainforest canopy',
  'glacier retreat', 'mangrove ecology', 'wetland restoration', 'biodiversity conservation',
  'architecture sustainability', 'passive house', 'green roof', 'bicycle infrastructure',
  'high-speed rail', 'electric vehicle', 'battery storage', 'smart grid',
  'cognitive psychology', 'working memory', 'sleep architecture', 'circadian rhythm',
  'neuroplasticity', 'language acquisition', 'bilingualism', 'musical acoustics',
  'printing press history', 'archaeological excavation', 'radiocarbon dating', 'ice core climate',
  'botanical garden', 'seed bank', 'agroforestry', 'soil microbiome',
  'desalination', 'aqueduct', 'roman engineering', 'suspension bridge',
  'telescope astronomy', 'exoplanet discovery', 'oceanography', 'deep sea hydrothermal',
  'bioluminescence', 'citizen science', 'museum conservation', 'digital library',
  'typography history', 'microfinance', 'behavioral economics', 'game theory'
];

const WRITING_THEMES = [
  { id: 'remote_work', topic: 'remote work and hybrid offices', noun: 'flexible workplace policies' },
  { id: 'ai_edu', topic: 'artificial intelligence tools in education', noun: 'automated learning assistants' },
  { id: 'public_transit', topic: 'free or subsidized public transportation', noun: 'urban mass transit systems' },
  { id: 'urban_green', topic: 'expanding parks and green corridors in cities', noun: 'urban green spaces' },
  { id: 'four_day_week', topic: 'adopting a four-day workweek', noun: 'shorter standard work schedules' },
  { id: 'plastic_bans', topic: 'banning single-use plastics in retail', noun: 'reusable packaging policies' },
  { id: 'life_learning', topic: 'lifelong learning and mid-career reskilling', noun: 'adult continuing education' },
  { id: 'social_media', topic: 'social media age limits for teenagers', noun: 'youth digital wellbeing rules' },
  { id: 'space_funding', topic: 'public funding for space exploration versus domestic needs', noun: 'scientific exploration budgets' },
  { id: 'local_food', topic: 'supporting local farmers markets over imported food', noun: 'regional food networks' },
  { id: 'univ_tuition', topic: 'making higher education tuition-free', noun: 'accessible university funding' },
  { id: 'language_study', topic: 'requiring foreign language study in secondary schools', noun: 'multilingual school curricula' },
  { id: 'bicycle_lanes', topic: 'replacing downtown car lanes with protected bike paths', noun: 'bicycle-friendly streets' },
  { id: 'arts_funding', topic: 'preserving public funding for music and visual arts in schools', noun: 'school arts programs' },
  { id: 'cashless', topic: 'transitioning cities toward completely cashless payments', noun: 'digital payment infrastructure' },
  { id: 'heritage_sites', topic: 'protecting historic neighborhoods amid housing shortages', noun: 'architectural preservation' },
  { id: 'sleep_starts', topic: 'starting high school classes later in the morning', noun: 'adolescent school schedules' },
  { id: 'gap_year', topic: 'taking a gap year before starting university', noun: 'pre-college work or travel' },
  { id: 'open_science', topic: 'requiring publicly funded research papers to be freely accessible', noun: 'open-access publishing' },
  { id: 'repair_right', topic: 'enacting right-to-repair laws for consumer electronics', noun: 'repairable technology standards' },
  { id: 'financial_lit', topic: 'teaching personal finance as a mandatory high school subject', noun: 'practical financial literacy' },
  { id: 'preventive_care', topic: 'investing healthcare budgets in preventive nutrition and exercise', noun: 'preventive public health' },
  { id: 'clean_energy', topic: 'accelerating solar and wind adoption through tax incentives', noun: 'clean energy transitions' },
  { id: 'library_hubs', topic: 'expanding public libraries into digital community centers', noun: 'modern neighborhood libraries' },
  { id: 'internships', topic: 'replacing unpaid internships with paid apprenticeships', noun: 'equitable career training' },
  { id: 'noise_curbs', topic: 'strictly regulating urban traffic and construction noise at night', noun: 'quiet city ordinances' },
  { id: 'museum_free', topic: 'eliminating admission fees at national museums', noun: 'free cultural institutions' },
  { id: 'volunteer_req', topic: 'encouraging community service credits for university graduation', noun: 'student civic engagement' },
  { id: 'paperless_gov', topic: 'moving essential public services onto digital portals', noun: 'e-government platforms' },
  { id: 'wildlife_bridges', topic: 'building vegetated overpasses across major highways for wildlife', noun: 'ecological wildlife corridors' }
];

const WRITING_FRAMES = [
  (t) => `Many policymakers are actively debating ${t.topic}. What are the most significant advantages and drawbacks of adopting ${t.noun}, and where do you stand? Explain your reasoning with concrete examples.`,
  (t) => `In recent years, ${t.topic} has gained widespread public attention. Do the long-term benefits of ${t.noun} outweigh the practical challenges they create? Support your argument carefully.`,
  (t) => `Some institutions hesitate to invest heavily in ${t.noun}, while others view ${t.topic} as essential for future progress. Discuss both perspectives before stating your own conclusion.`,
  (t) => `How could widespread adoption of ${t.noun} reshape everyday life for students and working families? Analyze both positive opportunities and potential unintended consequences.`,
  (t) => `Suppose your local city council asked citizens whether to prioritize ${t.noun}. Write a well-structured response explaining what evidence or real-world examples should guide that decision.`,
  (t) => `Compare a community that actively embraces ${t.noun} with one that maintains traditional practices instead of ${t.topic}. Which approach is more sustainable over the next decade?`,
  (t) => `To what extent should governments regulate or subsidize ${t.topic}? Explain your position with specific economic, social, or environmental reasons.`,
  (t) => `Critics often argue that ${t.noun} mainly benefit privileged groups rather than the broader public. Do you agree or disagree with this concern regarding ${t.topic}?`
];

const IW_FOLLOWUPS = [
  (t) => `What practical obstacle could slow down ${t.noun} in smaller towns, and how might local leaders address it fairly?`,
  (t) => `If your proposal on ${t.topic} were introduced next year, how should organizers measure whether it actually succeeded?`,
  (t) => `Who might experience the greatest inconvenience from changes to ${t.noun}, and what compromise would help them adapt?`,
  (t) => `Suppose funding is limited and only a pilot version of ${t.noun} is possible. Which single feature would you launch first and why?`,
  (t) => `How might young adults and older generations react differently to ${t.topic}? Give a specific example.`,
  (t) => `Beyond cost alone, what cultural or behavioral shift is necessary for ${t.noun} to work well long term?`
];

const RTS_ANGLES = [
  (t) => ({
    prompt: `Discuss your perspective on ${t.topic}.`,
    bullets: [
      `Explain why ${t.noun} matter in modern society`,
      'Describe one major benefit and one realistic challenge',
      'Suggest how communities can strike a sensible balance'
    ]
  }),
  (t) => ({
    prompt: `Imagine your university or city is planning changes involving ${t.topic}. Share your recommendation.`,
    bullets: [
      `State whether you support expanding ${t.noun}`,
      'Support your opinion with an everyday example',
      'Mention one group of people who would be affected most'
    ]
  }),
  (t) => ({
    prompt: `How has public thinking about ${t.topic} evolved in recent years?`,
    bullets: [
      'Compare how things worked in the past versus today',
      `Identify the main force driving interest in ${t.noun}`,
      'Predict how this trend may develop over the next ten years'
    ]
  }),
  (t) => ({
    prompt: `Explain both sides of the debate surrounding ${t.topic}.`,
    bullets: [
      `Give one strong argument in favor of ${t.noun}`,
      'Give one reasonable concern raised by critics',
      'Conclude with your own balanced judgment'
    ]
  }),
  (t) => ({
    prompt: `Describe an experience or observation connected to ${t.topic}.`,
    bullets: [
      'Briefly introduce the situation or observation',
      `Explain what it shows about ${t.noun}`,
      'Share what lesson others can take from it'
    ]
  })
];

const SPEAK_SAMPLE_FRAMES = [
  (t) => `People hold strongly divided opinions about ${t.topic}. Explain your personal viewpoint, weighing both short-term costs and long-term benefits of ${t.noun}.`,
  (t) => `If you were advising decision-makers on ${t.topic}, what priorities should guide their plan for ${t.noun}? Use detailed reasons and examples.`,
  (t) => `In what ways does ${t.topic} reflect broader shifts in technology, work, or community values? Discuss several concrete examples in detail.`,
  (t) => `Some experts worry that rapid adoption of ${t.noun} creates unintended problems, while others insist delay is riskier. Evaluate both views thoroughly.`,
  (t) => `Describe how ${t.topic} affects people across different income levels or age groups, and explain what fair policies regarding ${t.noun} look like.`,
  (t) => `Do you think ${t.noun} will become standard worldwide within twenty years? Analyze the main factors that will determine whether ${t.topic} succeeds.`
];

const IS_ARCS = [
  {
    topic: 'Campus Study Habits & Academic Balance',
    turns: [
      'Hi! To start, how do you usually organize your weekly study schedule when you have multiple deadlines approaching?',
      'Which study environment works best for you — a quiet library, a lively café, or studying at home — and why?',
      'Have you noticed a difference in your productivity when you work alone compared with studying in a small group?',
      'When you hit a difficult concept in a new subject, what steps do you take first to figure it out?',
      'How do you avoid burnout or distractions from your phone during long preparation periods?',
      'Looking back over the past year, what study habit improved your results the most?'
    ]
  },
  {
    topic: 'Urban Life, Transit & Sustainability',
    turns: [
      'Tell me about how people usually commute in the city or town where you currently live.',
      'What single improvement to local public transportation would make the biggest difference for residents?',
      'Do you think cities should prioritize building more parks or adding more affordable apartments first, and why?',
      'In what small ways do you try to reduce waste or energy use in your own daily routine?',
      'Have changing weather patterns affected outdoor activities or travel plans in your region?',
      'How do you imagine an ideal neighborhood thirty years from now looking different from today?'
    ]
  },
  {
    topic: 'Technology, AI & Future Skills',
    turns: [
      'Which digital tool or app do you rely on most during a typical weekday, and how does it help you?',
      'How has artificial intelligence changed the way students research ideas or practice new skills?',
      'What skills do you think will remain uniquely human and valuable even as software grows smarter?',
      'When learning a new technical skill, do you prefer structured classes or hands-on trial and error?',
      'Should schools restrict smartphones inside classrooms, or teach students how to use them responsibly?',
      'What new skill outside your main field would you love to learn next year if you had extra time?'
    ]
  },
  {
    topic: 'Community, Travel & Cultural Exchange',
    turns: [
      'Tell me about a festival, public space, or local tradition from your hometown that visitors always appreciate.',
      'What has been your most memorable experience visiting a new place or meeting people from another background?',
      'When traveling somewhere unfamiliar, do you prefer planning every detail ahead or exploring spontaneously?',
      'How can sharing meals or music help bridge differences between neighbors who do not speak the same first language?',
      'Have you ever volunteered for a local event or helped organize a community project? What was it like?',
      'If a friend from abroad came to visit you for just two days, where would you take them first and why?'
    ]
  }
];

const IS_FOLLOWUPS = [
  'Interesting point! Could you walk me through a specific time when that made a real difference for you?',
  'Looking at the bigger picture, what challenge makes it hard for most people to stay consistent with that?',
  'Suppose you had to recommend one practical first step to a beginner in that area — what would you suggest?',
  'On the flip side, is there any situation where taking the opposite approach actually works better?',
  'How has your view on that changed over the last couple of years compared with when you started?',
  'To wrap up, what single lesson from that experience would you carry into your future work or studies?'
];

const FALLBACK_IR_SENTENCES = [
  'Municipal budgets often allocate separate funds for seasonal bridge inspections and winter road maintenance.',
  'Archaeologists frequently catalog pottery shards by firing temperature and mineral clay composition.',
  'Composting facilities convert restaurant food scraps into nutrient-rich soil amendments for rural orchards.',
  'Acoustic engineers measure concert hall reverberation times using brief calibrated sound impulses.',
  'Migratory songbirds rely on geomagnetic cues alongside starlight when navigating across continents at night.',
  'Public transit agencies increasingly install solar-powered arrival displays at suburban bus shelters.'
];

const FALLBACK_IR_TITLES = [
  'How Deep Geothermal Wells Heat Northern Towns',
  'The Evolution of Silk Trade Along Maritime Routes',
  'Why High-Altitude Observatory Telescopes Require Dry Air',
  'Restoring Historic Railway Depots as Community Markets'
];

const IR_DISTRACTORS_POOL = {
  ing: ['computing', 'traveling', 'borrowing', 'advertising', 'gardening', 'listening', 'purchasing', 'painting'],
  ed: ['postponed', 'ignored', 'borrowed', 'celebrated', 'cancelled', 'painted', 'delivered', 'folded'],
  ly: ['briefly', 'quietly', 'accidentally', 'loosely', 'barely', 'suddenly', 'cheaply', 'narrowly'],
  s: ['vehicles', 'receipts', 'luggage', 'schedules', 'journals', 'lanterns', 'packages', 'curtains'],
  base: ['pattern', 'channel', 'harvest', 'library', 'weather', 'balance', 'compass', 'budget', 'festival', 'cabinet']
};

const PHOTO_USED_PAGE_CACHE = new Set();

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;|&gt;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function fetchWithTimeout(url, { headers = {}, timeoutMs = 3200 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  return fetch(url, { headers, signal: ctrl.signal }).finally(() => clearTimeout(timer));
}

export function prefetchPhotoUrl(url) {
  if (typeof window === 'undefined' || typeof Image === 'undefined' || !url) return;
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  } catch {}
}

// ---------------------------------------------------------------------------
// 1. INFINITE LIVE REAL PHOTOS (Wikimedia Commons API + Local Fallback)
// ---------------------------------------------------------------------------
const BAD_PHOTO_RE = /\b(18\d\d|19[0-8]\d|NARA|HABS|LOC|archive|scan|map|diagram|chart|graph|coat of arms|logo|flag|seal|signature|icon|stamp|portrait painting|oil on|engraving|woodcut|postcard|monograph|sketch|drawing)\b/i;

async function fetchLivePhoto({ type, difficulty, seenIds, usedIds }) {
  const topic = pickRandom(LIVE_PHOTO_TOPICS);
  const offset = Math.floor(Math.random() * 18);
  const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(`filetype:bitmap ${topic}`)}&gsrlimit=12&gsroffset=${offset}&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=760&format=json&origin=*`;
  const resp = await fetchWithTimeout(apiUrl, { timeoutMs: 3400 });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  const pages = shuffleArray(Object.values(data.query?.pages || {}));

  for (const p of pages) {
    const title = String(p.title || '').replace(/^File:/i, '');
    if (BAD_PHOTO_RE.test(title)) continue;
    const ii = p.imageinfo?.[0];
    if (!ii || ii.mime !== 'image/jpeg' || !ii.width || !ii.height || ii.width < 600) continue;
    const ratio = ii.width / ii.height;
    if (ratio < 0.72 || ratio > 1.85) continue;

    const id = `live_photo_${p.pageid}`;
    if (seenIds.has(id) || usedIds.has(id) || PHOTO_USED_PAGE_CACHE.has(id)) continue;

    const meta = ii.extmetadata || {};
    const dateStr = stripHtml(meta.DateTimeOriginal?.value || '');
    if (dateStr && /\b(18\d\d|19[0-8]\d)\b/.test(dateStr)) continue;

    const cleanDesc = stripHtml(meta.ImageDescription?.value || '')
      .replace(/https?:\/\/\S+/g, '')
      .slice(0, 260)
      .trim();
    const cleanTitle = title.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').replace(/\(\d+\)/g, '').trim();
    const cats = stripHtml(meta.Categories?.value || '').split('|').slice(0, 4).join(', ');
    const imageDescription = [cleanTitle, cleanDesc, topic, cats].filter(Boolean).join('. ');
    if (imageDescription.length < 15) continue;

    PHOTO_USED_PAGE_CACHE.add(id);
    const photoUrl = ii.thumburl || ii.url;
    const fallbackScene = pickRandom(SCENES);
    const niceSubject = cleanTitle.length > 6 && cleanTitle.length < 75 ? cleanTitle : topic;

    return {
      id,
      type,
      difficulty,
      sceneId: fallbackScene.id,
      title: niceSubject,
      photoUrl,
      fallbackPhotoUrl: fallbackScene.photoUrl,
      imageDescription,
      sampleAnswer: `In the photograph (${niceSubject}), focus on describing the main subject, surrounding setting, colors, lighting, and what appears to be happening in the foreground and background.`,
      prompt: type === 'speak_photo'
        ? `Describe the image below in detail. Talk about who or what is in the scene, the setting, and the overall atmosphere.`
        : 'Write a description of the image below for 1 minute.',
      isInfiniteGenerated: true
    };
  }
  return null;
}

// ---------------------------------------------------------------------------
// 2. LIVE WIKIPEDIA PASSAGES (read_complete, fill_blanks, listen_type, read_aloud, IR)
// ---------------------------------------------------------------------------
function cleanWikiSentences(extract) {
  const sanitized = String(extract || '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const rawSentences = sanitized.match(/[^.!?]+[.!?]+(?:\s+|$)/g) || [];
  return rawSentences
    .map((s) => s.trim())
    .filter((s) => {
      if (s.length < 40 || s.length > 190) return false;
      if (!/^[A-Z]/.test(s)) return false;
      // Avoid noisy punctuation, abbreviations, or non-ASCII characters for clean DET speech/text
      if (/[^\x20-\x7E'’—–-]/.test(s)) return false;
      if (/\b(?:e\.g|i\.e|et al|ca|Dr|St|Mr|Ms)\./i.test(s)) return false;
      const wc = s.split(/\s+/).length;
      return wc >= 8 && wc <= 26;
    });
}

async function fetchWikiArticle(seenIds = new Set(), usedIds = new Set()) {
  const topic = pickRandom(WIKI_TOPICS);
  const offset = Math.floor(Math.random() * 6);
  const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(topic)}&gsrlimit=6&gsroffset=${offset}&prop=extracts&explaintext=1&exchars=1800&format=json&origin=*`;
  const resp = await fetchWithTimeout(url, { timeoutMs: 3000 });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  const pages = shuffleArray(Object.values(data.query?.pages || {}));

  for (const p of pages) {
    const id = `wiki_${p.pageid}`;
    if (seenIds.has(id) || usedIds.has(id)) continue;
    if (/disambiguation|list of/i.test(p.title || '')) continue;
    const sentences = cleanWikiSentences(p.extract || '');
    if (sentences.length >= 2) {
      return { pageid: p.pageid, title: p.title, topic, sentences };
    }
  }
  return null;
}

function buildInfiniteCTestFromArticle(article, difficulty) {
  let chosen = article.sentences.slice(0, 5);
  while (chosen.length > 3 && chosen.join(' ').split(/\s+/).length > 125) {
    chosen = chosen.slice(0, -1);
  }
  if (chosen.length < 3) return null;

  const firstSentence = `${chosen[0]} `;
  const lastSentence = chosen[chosen.length - 1];
  const middleText = `${chosen.slice(1, -1).join(' ')} `;
  const tokens = middleText.match(/[A-Za-z]+|[^A-Za-z]+/g) || [];
  const wordIndices = [];
  for (let i = 0; i < tokens.length; i++) {
    if (/^[a-z]{4,14}$/.test(tokens[i])) wordIndices.push(i);
  }
  if (wordIndices.length < 5) return null;

  const desiredBlanks = Math.min(9, Math.max(5, Math.floor(wordIndices.length / 4)));
  const selectedWordIndices = new Set();
  for (const idx of shuffleArray(wordIndices)) {
    if (selectedWordIndices.size >= desiredBlanks) break;
    if (![...selectedWordIndices].some((c) => Math.abs(c - idx) < 4)) {
      selectedWordIndices.add(idx);
    }
  }
  if (selectedWordIndices.size < 5) return null;

  const segments = [{ text: firstSentence }];
  let buf = '';
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (selectedWordIndices.has(i)) {
      if (buf) { segments.push({ text: buf }); buf = ''; }
      const prefixLen = Math.max(1, Math.min(5, Math.floor(tok.length / 2)));
      segments.push({ prefix: tok.slice(0, prefixLen), missing: tok.slice(prefixLen).toLowerCase() });
    } else {
      buf += tok;
    }
  }
  if (buf || lastSentence) segments.push({ text: buf + lastSentence });

  return {
    id: `live_rc_${article.pageid}_${Math.floor(Math.random() * 1000)}`,
    type: 'read_complete',
    difficulty,
    title: article.title,
    segments,
    isInfiniteGenerated: true
  };
}

function buildInfiniteFillBlanksFromArticle(article, difficulty) {
  for (const s of shuffleArray(article.sentences)) {
    const matches = [...s.matchAll(/\b([a-z]{6,12})\b/g)].map((m) => ({ word: m[1], index: m.index }));
    if (!matches.length) continue;
    const pick = pickRandom(matches);
    const prefixLen = Math.max(2, Math.min(5, Math.floor(pick.word.length / 2)));
    const prefix = pick.word.slice(0, prefixLen);
    const missing = pick.word.slice(prefixLen);
    if (missing.length < 2) continue;
    return {
      id: `live_fb_${article.pageid}_${pick.word}`,
      type: 'fill_blanks',
      difficulty,
      before: s.slice(0, pick.index),
      prefix,
      missing,
      after: s.slice(pick.index + pick.word.length),
      fullWord: pick.word,
      isInfiniteGenerated: true
    };
  }
  return null;
}

function pickDistractorsForWord(targetWord, allTokens) {
  let pool = IR_DISTRACTORS_POOL.base;
  if (targetWord.endsWith('ing')) pool = IR_DISTRACTORS_POOL.ing;
  else if (targetWord.endsWith('ed')) pool = IR_DISTRACTORS_POOL.ed;
  else if (targetWord.endsWith('ly')) pool = IR_DISTRACTORS_POOL.ly;
  else if (targetWord.endsWith('s')) pool = IR_DISTRACTORS_POOL.s;
  const filtered = pool.filter((w) => w !== targetWord && !allTokens.has(w));
  const picks = shuffleArray(filtered).slice(0, 3);
  while (picks.length < 3) {
    const extra = IR_DISTRACTORS_POOL.base.find((w) => w !== targetWord && !picks.includes(w));
    if (!extra) break;
    picks.push(extra);
  }
  return shuffleArray([targetWord, ...picks]);
}

function buildInfiniteIRFromArticle(article, difficulty) {
  if (article.sentences.length < 5) return null;
  const fullSentences = article.sentences.slice(0, Math.min(7, article.sentences.length));
  const stage1Paragraph = fullSentences.slice(0, 4).join(' ');
  const allTokens = new Set((stage1Paragraph.toLowerCase().match(/[a-z]+/g) || []));

  // Pick 5 spaced target words in stage1Paragraph
  const wordMatches = [...stage1Paragraph.matchAll(/\b([a-z]{6,13})\b/g)]
    .map((m) => ({ word: m[1], index: m.index, end: m.index + m[1].length }));
  const chosen = [];
  for (const wm of shuffleArray(wordMatches)) {
    if (chosen.length >= 5) break;
    if (!chosen.some((c) => Math.abs(c.index - wm.index) < 32)) chosen.push(wm);
  }
  if (chosen.length < 5) return null;
  chosen.sort((a, b) => a.index - b.index);

  const paragraphParts = [];
  const blanks = [];
  let cursor = 0;
  for (const c of chosen) {
    paragraphParts.push(stage1Paragraph.slice(cursor, c.index));
    blanks.push({ options: pickDistractorsForWord(c.word, allTokens), correct: c.word });
    cursor = c.end;
  }
  paragraphParts.push(stage1Paragraph.slice(cursor));

  // Stage 2: gap at sentence index 2 or 3
  const gapIdx = Math.min(3, fullSentences.length - 2);
  const correctMiddle = fullSentences[gapIdx];
  const before = fullSentences.slice(0, gapIdx).join(' ');
  const after = fullSentences.slice(gapIdx + 1).join(' ');
  const stage2Distractors = shuffleArray(FALLBACK_IR_SENTENCES).slice(0, 3);

  // Stage 3a & 3b: unique-keyword highlight questions (guaranteed single unambiguous sentence match)
  const wordSentMap = new Map();
  fullSentences.forEach((s, idx) => {
    const uniq = new Set((s.toLowerCase().match(/\b[a-z]{6,15}\b/g) || []));
    for (const w of uniq) {
      const list = wordSentMap.get(w) || [];
      list.push(idx);
      wordSentMap.set(w, list);
    }
  });
  const uniqueKeywordsBySent = (idx) => {
    const s = fullSentences[idx];
    const words = [...new Set(s.toLowerCase().match(/\b[a-z]{6,15}\b/g) || [])];
    return words.filter((w) => (wordSentMap.get(w) || []).length === 1);
  };
  const kwA = pickRandom(uniqueKeywordsBySent(1)) || null;
  const sentB = fullSentences.length - 1;
  const kwB = pickRandom(uniqueKeywordsBySent(sentB)) || null;
  if (!kwA || !kwB) return null;

  const mainIdeaCorrect = fullSentences[0];
  const mainIdeaOpts = shuffleArray([mainIdeaCorrect, ...shuffleArray(FALLBACK_IR_SENTENCES).slice(0, 3)]);
  const titleOpts = shuffleArray([article.title, ...shuffleArray(FALLBACK_IR_TITLES).slice(0, 3)]);

  return {
    id: `live_ir_${article.pageid}`,
    type: 'interactive_reading',
    difficulty,
    title: article.title,
    stage1: { paragraphParts, blanks },
    stage2: { before, after, options: shuffleArray([correctMiddle, ...stage2Distractors]), correct: correctMiddle },
    fullSentences,
    stage3a: {
      question: `Highlight the sentence that specifically refers to "${kwA}" in the context of ${article.title}.`,
      correctSentenceIndex: 1
    },
    stage3b: {
      question: `Highlight the closing sentence that mentions "${kwB}".`,
      correctSentenceIndex: sentB
    },
    stage4: {
      question: 'Which statement best summarizes the main topic of this passage?',
      options: mainIdeaOpts,
      correct: mainIdeaCorrect
    },
    stage5: {
      options: titleOpts,
      correct: article.title
    },
    isInfiniteGenerated: true
  };
}

// ---------------------------------------------------------------------------
// 3. PROCEDURAL COMBINATORIAL GENERATORS (0 ms, works online & offline)
// ---------------------------------------------------------------------------
function pickFreshCombination(totalThemes, totalFrames, prefix, seenIds, usedIds) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const ti = Math.floor(Math.random() * totalThemes);
    const fi = Math.floor(Math.random() * totalFrames);
    const id = `${prefix}_${ti}_${fi}`;
    if (!seenIds.has(id) && !usedIds.has(id)) return { ti, fi, id };
  }
  const ti = Math.floor(Math.random() * totalThemes);
  const fi = Math.floor(Math.random() * totalFrames);
  return { ti, fi, id: `${prefix}_${ti}_${fi}_${Date.now()}` };
}

function generateCombinatorialTask(type, difficulty, seenIds, usedIds) {
  if (type === 'writing_sample') {
    const { ti, fi, id } = pickFreshCombination(WRITING_THEMES.length, WRITING_FRAMES.length, 'inf_ws', seenIds, usedIds);
    return { id, type, difficulty, prompt: WRITING_FRAMES[fi](WRITING_THEMES[ti]), isInfiniteGenerated: true };
  }
  if (type === 'interactive_writing') {
    const { ti, fi, id } = pickFreshCombination(WRITING_THEMES.length, Math.min(WRITING_FRAMES.length, IW_FOLLOWUPS.length), 'inf_iw', seenIds, usedIds);
    const t = WRITING_THEMES[ti];
    return {
      id,
      type,
      difficulty,
      part1Prompt: WRITING_FRAMES[fi](t),
      part2Prompt: IW_FOLLOWUPS[fi](t),
      isInfiniteGenerated: true
    };
  }
  if (type === 'read_then_speak') {
    const { ti, fi, id } = pickFreshCombination(WRITING_THEMES.length, RTS_ANGLES.length, 'inf_rts', seenIds, usedIds);
    const built = RTS_ANGLES[fi](WRITING_THEMES[ti]);
    return { id, type, difficulty, prompt: built.prompt, bullets: built.bullets, isInfiniteGenerated: true };
  }
  if (type === 'speaking_sample') {
    const { ti, fi, id } = pickFreshCombination(WRITING_THEMES.length, SPEAK_SAMPLE_FRAMES.length, 'inf_ss', seenIds, usedIds);
    return { id, type, difficulty, prompt: SPEAK_SAMPLE_FRAMES[fi](WRITING_THEMES[ti]), isInfiniteGenerated: true };
  }
  if (type === 'interactive_speaking') {
    const arcIdx = Math.floor(Math.random() * IS_ARCS.length);
    const arc = IS_ARCS[arcIdx];
    const startIdx = Math.floor(Math.random() * arc.turns.length);
    const fuIdx = Math.floor(Math.random() * IS_FOLLOWUPS.length);
    const seq = [
      arc.turns[startIdx],
      arc.turns[(startIdx + 1) % arc.turns.length],
      arc.turns[(startIdx + 2) % arc.turns.length],
      IS_FOLLOWUPS[fuIdx],
      arc.turns[(startIdx + 3) % arc.turns.length],
      IS_FOLLOWUPS[(fuIdx + 2) % IS_FOLLOWUPS.length]
    ];
    return {
      id: `inf_is_${arcIdx}_${startIdx}_${fuIdx}_${Math.floor(Math.random() * 100)}`,
      type,
      difficulty,
      interviewerName: 'Sam (Interviewer)',
      topicTitle: arc.topic,
      scenario: `A natural 6-question interview focusing on ${arc.topic}.`,
      turnDurationSec: 35,
      turns: seq.map((audioText) => ({ audioText })),
      isInfiniteGenerated: true
    };
  }
  return null;
}

function hashSentenceKey(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function countWords(sentence) {
  return String(sentence || '').trim().split(/\s+/).filter(Boolean).length;
}

function polishSentence(raw, isQuestion = false) {
  const trimmed = String(raw || '').trim().replace(/\s+/g, ' ').replace(/[.?!]+$/, '');
  if (!trimmed) return '';
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return `${capitalized}${isQuestion ? '?' : '.'}`;
}

// ---------------------------------------------------------------------------
// 3B. REAL-DET NATURAL SPOKEN LISTEN & TYPE + READ ALOUD ENGINE (5 CEFR BANDS)
// ---------------------------------------------------------------------------
const LISTEN_TYPE_WORD_RANGES = {
  1: [5, 7],
  2: [7, 9],
  3: [9, 11],
  4: [11, 13],
  5: [13, 15]
};

const READ_ALOUD_WORD_RANGES = {
  1: [9, 11],
  2: [10, 12],
  3: [11, 14],
  4: [12, 15],
  5: [13, 16]
};

const LT_PATTERNS = {
  // Level 1 (A2): 5-7 words — everyday campus, home & city speech
  1: [
    () => {
      const leads = [
        { s: 'Could you', q: true },
        { s: 'Can you', q: true },
        { s: 'Please', q: false },
        { s: 'Remember to', q: false }
      ];
      const actions = [
        'open the window', 'lock the front door', 'check the bus schedule',
        'bring your student card', 'turn off the lights', 'leave your keys',
        'wash the fresh apples', 'carry this small box', 'sign the guest book',
        'pack a warm jacket', 'check your email', 'move those extra chairs'
      ];
      const ends = ['now', 'before noon', 'after class', 'on Friday', 'by the door', 'this morning', 'right away', 'before lunch'];
      const lead = pickRandom(leads);
      return polishSentence(`${lead.s} ${pickRandom(actions)} ${pickRandom(ends)}`, lead.q);
    },
    () => {
      const subs = [
        'The bus', 'Our train', 'The library', 'The bakery',
        'The museum', 'The market', 'Her class', 'The ferry'
      ];
      const verbs = ['opens', 'closes', 'arrives', 'leaves', 'starts'];
      const ends = [
        'at nine', 'before noon', 'at eight tonight', 'early on Saturdays',
        'in ten minutes', 'right after lunch', 'every morning', 'on time'
      ];
      const s = pickRandom(subs);
      let v = pickRandom(verbs);
      if (s === 'The bus' || s === 'Our train' || s === 'The ferry') v = pickRandom(['arrives', 'leaves']);
      else if (s === 'Her class') v = pickRandom(['starts', 'ends']);
      else v = pickRandom(['opens', 'closes']);
      return polishSentence(`${s} ${v} ${pickRandom(ends)}`, false);
    },
    () => {
      const subjects = ['you', 'your brother', 'your sister', 'they', 'the students'];
      const acts = [
        'pack an umbrella', 'find the car keys', 'buy fresh bread',
        'catch the morning train', 'meet the new teacher', 'finish the math homework',
        'bring a blue pen', 'reserve a quiet table', 'visit the art museum', 'clean the living room'
      ];
      const pastTimes = ['yesterday', 'this morning', 'last night', 'earlier today', 'last weekend'];
      return polishSentence(`Did ${pickRandom(subjects)} ${pickRandom(acts)} ${pickRandom(pastTimes)}`, true);
    },
    () => {
      const queries = [
        { q: true, stem: 'Where can I find a', targets: ['quiet seat', 'city map', 'clean towel', 'blue notebook', 'bike rack', 'spare pen'] },
        { q: true, stem: 'Did anyone find my', targets: ['house keys', 'student card', 'green umbrella', 'brown jacket', 'glass bottle', 'black wallet'] },
        { q: false, stem: 'Everyone enjoyed the', targets: ['sunny walk', 'fresh bread', 'music show', 'warm soup', 'art class', 'short trip'], ends: ['yesterday', 'this morning', 'last night', 'earlier today', 'last weekend'] }
      ];
      const pick = pickRandom(queries);
      if (!pick.q) {
        return polishSentence(`${pick.stem} ${pickRandom(pick.targets)} ${pickRandom(pick.ends)}`, false);
      }
      return polishSentence(`${pick.stem} ${pickRandom(pick.targets)}`, true);
    },
    () => {
      const persons = ['My sister', 'His uncle', 'Our neighbor', 'Her cousin', 'The chef'];
      const dishes = ['fresh pasta', 'vegetable soup', 'grilled fish', 'apple pie', 'warm bread'];
      const when = ['every Sunday', 'for dinner tonight', 'at home', 'after work', 'most weekends'];
      return polishSentence(`${pickRandom(persons)} cooks ${pickRandom(dishes)} ${pickRandom(when)}`, false);
    },
    () => {
      const starters = ['We plan to', 'I hope to', 'She wants to', 'They need to'];
      const goals = ['paint the room', 'visit the harbor', 'fix that fence', 'wash the car', 'clean the desk'];
      const when = ['today', 'tomorrow', 'this Friday', 'very soon'];
      return polishSentence(`${pickRandom(starters)} ${pickRandom(goals)} ${pickRandom(when)}`, false);
    },
    () => {
      const items = ['This new sweater', 'That leather bag', 'Her winter coat', 'His blue shirt', 'That wooden chair'];
      const adjs = ['feels very soft', 'looks brand new', 'costs too much', 'fits quite nicely', 'seems surprisingly light'];
      return polishSentence(`${pickRandom(items)} ${pickRandom(adjs)}`, false);
    }
  ],

  // Level 2 (B1): 7-9 words — daily campus, travel & office speech
  2: [
    () => {
      const events = [
        'Several trains were delayed', 'Two outdoor games were canceled', 'The morning ferry was delayed',
        'Our afternoon tour was moved', 'The outdoor concert was postponed', 'Both morning flights were delayed'
      ];
      const reasons = [
        'because of heavy fog', 'because of sudden rain', 'during the power outage',
        'until next Tuesday morning', 'due to strong winds', 'due to road repairs'
      ];
      return polishSentence(`${pickRandom(events)} ${pickRandom(reasons)}`, false);
    },
    () => {
      const actors = [
        'Local farmers', 'Campus volunteers', 'Library staff members', 'City workers',
        'Senior students', 'Neighborhood bakers'
      ];
      const actions = [
        'sell fresh fruit', 'plant young trees', 'host study workshops',
        'clean bike paths', 'collect used books', 'offer guided tours'
      ];
      const wheres = [
        'every Saturday morning', 'near the train station', 'at the community center',
        'behind the main library', 'throughout the summer'
      ];
      return polishSentence(`${pickRandom(actors)} ${pickRandom(actions)} ${pickRandom(wheres)}`, false);
    },
    () => {
      const leads = ['Could you', 'Would you', 'Remember to', 'You should'];
      const acts = [
        'submit your short essay', 'send the updated schedule', 'review these draft slides',
        'print two extra copies', 'email the lab report', 'return those library books',
        'sign the apartment contract', 'water the patio plants'
      ];
      const deadlines = ['before Friday afternoon', 'by noon tomorrow', 'before the meeting starts', 'prior to closing time', 'after lunch today'];
      const lead = pickRandom(leads);
      return polishSentence(`${lead} ${pickRandom(acts)} ${pickRandom(deadlines)}`, lead.startsWith('Could') || lead.startsWith('Would'));
    },
    () => {
      const habits = [
        'Taking a short walk', 'Reading twenty pages daily', 'Writing new words down',
        'Drinking enough clean water', 'Packing your lunch early', 'Reviewing your notes daily'
      ];
      const outcomes = [
        'helps clear your mind quickly', 'saves time during busy mornings',
        'improves memory over the week', 'keeps your focus steady today', 'makes hard homework feel easier'
      ];
      return polishSentence(`${pickRandom(habits)} ${pickRandom(outcomes)}`, false);
    },
    () => {
      const actors = ['My roommate', 'Our team leader', 'His sister', 'The new manager', 'That photographer'];
      const verbs = ['prefers working quietly in the morning', 'usually skips dessert after big dinners', 'seldom checks email during weekends', 'recently started riding bikes to work', 'enjoys cooking healthy meals at home'];
      return polishSentence(`${pickRandom(actors)} ${pickRandom(verbs)}`, false);
    },
    () => {
      const stems = ['Who told the class about', 'How many friends joined', 'When should guests arrive at'];
      const objs = ['our Friday workshop', 'the weekend picnic', 'tomorrow afternoon tour', 'that free photography class'];
      return polishSentence(`${pickRandom(stems)} ${pickRandom(objs)}`, true);
    },
    () => {
      const comparisons = [
        'Morning trains cost less than',
        'Quiet rooms work better than',
        'Orchard apples taste sweeter than',
        'Side streets take less than'
      ];
      const tail = {
        0: 'driving through city traffic',
        1: 'studying in noisy halls',
        2: 'canned supermarket fruit snacks',
        3: 'riding slow crosstown buses'
      };
      const i = Math.floor(Math.random() * comparisons.length);
      return polishSentence(`${comparisons[i]} ${tail[i]}`, false);
    }
  ],

  // Level 3 (B2): 9-11 words — connected workplace & academic speech
  3: [
    () => {
      const pairs = [
        {
          clause: 'Before signing the apartment lease,',
          actions: ['remember to read every page', 'check utility bills with owners', 'inspect each room for damage']
        },
        {
          clause: 'Before leaving the chemistry lab,',
          actions: ['be sure to lock windows', 'wash every beaker with soap', 'switch off heaters near benches']
        },
        {
          clause: 'After finishing the morning shift,',
          actions: ['remember to clean your desk', 'leave storage keys inside drawers', 'send a brief team update']
        },
        {
          clause: 'Before booking your return flight,',
          actions: ['compare prices across several days', 'check airline baggage limits first', 'confirm arrival times near home']
        },
        {
          clause: 'When revising your final essay,',
          actions: ['check every paragraph for errors', 'read each section out loud', 'back up all project files']
        }
      ];
      const pick = pickRandom(pairs);
      return polishSentence(`${pick.clause} ${pickRandom(pick.actions)}`, false);
    },
    () => {
      const topics = [
        'Public libraries often offer workshops and',
        'Studying with a partner makes homework',
        'Comparing train times early saves passengers',
        'Solar roof panels now power our',
        'Planting street trees lowers summer heat',
        'Weekly teacher feedback helped students build'
      ];
      const endings = {
        0: ['quiet study rooms for neighbors', 'free clubs during winter months'],
        1: ['much easier to grasp quickly', 'far more enjoyable every week'],
        2: ['valuable time on holiday weekends', 'hours during busy morning commutes'],
        3: ['campus gym through sunny afternoons', 'local library and main hall'],
        4: ['across crowded sunny city blocks', 'outside busy neighborhood grade schools'],
        5: ['stronger writing skills this term', 'steady confidence before final exams']
      };
      const idx = Math.floor(Math.random() * topics.length);
      return polishSentence(`${topics[idx]} ${pickRandom(endings[idx])}`, false);
    },
    () => {
      const starters = [
        {
          stem: 'Do you know when the bookstore',
          tails: ['opens during final exam week', 'offers discounts on used textbooks', 'restocks notebooks after weekend breaks']
        },
        {
          stem: 'Could you tell when the museum',
          tails: ['opens its new photo exhibit', 'hosts free tours for students', 'closes on Sunday winter afternoons']
        },
        {
          stem: 'Did anyone ask when our teacher',
          tails: ['posts study guides on campus', 'returns graded essays this Friday', 'reviews sample questions in class']
        },
        {
          stem: 'Have you heard if transit crews',
          tails: ['added extra evening buses today', 'reopened the east bridge Monday', 'started cheaper student pass sales']
        }
      ];
      const pick = pickRandom(starters);
      return polishSentence(`${pick.stem} ${pickRandom(pick.tails)}`, true);
    },
    () => {
      const orgs = [
        'Public libraries', 'Community centers', 'Campus writing tutors',
        'Local bookstores', 'Neighborhood schools', 'Student clubs'
      ];
      const offers = [
        'offer free evening workshops', 'host weekly reading groups',
        'provide quiet study rooms', 'organize useful career talks',
        'share helpful grammar guides'
      ];
      const whos = [
        'for local residents', 'every Tuesday night', 'throughout this semester',
        'during final exam week', 'after afternoon classes'
      ];
      return polishSentence(`${pickRandom(orgs)} ${pickRandom(offers)} ${pickRandom(whos)}`, false);
    },
    () => {
      const openers = [
        'Many travelers pack one light bag',
        'Corner bookshops earn loyal regular visitors',
        'Morning runners pick shaded river paths',
        'Freshmen often join weekend hiking clubs'
      ];
      const reasons = [
        'to skip baggage delays',
        'through warm daily greetings',
        'to enjoy cooler mornings',
        'for meeting friendly classmates'
      ];
      const i = Math.floor(Math.random() * openers.length);
      return polishSentence(`${openers[i]} ${reasons[i]}`, false);
    },
    () => {
      const qs = [
        'How long has our town museum kept',
        'Why do hikers check weather before',
        'What helped your sister pick science',
        'Which subway line reaches our airport fastest'
      ];
      const ends = [
        'old postcards in archives',
        'hiking steep autumn trails',
        'during her second year',
        'on rainy winter nights'
      ];
      const i = Math.floor(Math.random() * qs.length);
      return polishSentence(`${qs[i]} ${ends[i]}`, true);
    },
    () => {
      const actors = ['Our program director', 'The lead architect', 'My lab advisor', 'The band conductor'];
      const actions = [
        'split that big project into weekly steps',
        'kept every early sketch in dated folders',
        'explained why small checks prevent costly errors',
        'asked student players to watch subtle tempos'
      ];
      return polishSentence(`${pickRandom(actors)} ${pickRandom(actions)}`, false);
    }
  ],

  // Level 4 (C1): 11-13 words — nuanced academic & professional spoken English
  4: [
    () => {
      const reporters = [
        'Local officials confirmed that', 'City planners noticed that',
        'Recent surveys showed that', 'Annual reports revealed that',
        'Community leaders observed that', 'Regional experts noted that'
      ];
      const clauses = [
        'shaded parks noticeably reduce summer heat across busy neighborhoods',
        'wider bike lanes encourage more commuters to leave cars home',
        'expanded train service lowers travel times for suburban workers',
        'bright hallway lights make evening walks feel safer downtown',
        'early storm warnings help coastal families protect their homes',
        'free library computers help local residents update their resumes',
        'planting native trees strengthens local bird habitats each spring',
        'clear transit maps help new visitors navigate downtown easily',
        'regular sleep habits improve daily focus across age groups',
        'neighborhood gardens give senior citizens peaceful places to meet'
      ];
      return polishSentence(`${pickRandom(reporters)} ${pickRandom(clauses)}`, false);
    },
    () => {
      const habits = [
        'Practicing spoken English daily', 'Reviewing class notes early',
        'Discussing tough readings together', 'Writing short summaries weekly',
        'Preparing clear outlines beforehand'
      ];
      const verbs = [
        'helps students retain', 'helps learners remember',
        'lets speakers recall', 'helps writers explain', 'lets busy students organize'
      ];
      const ends = [
        'key ideas during final exams', 'complex facts in clear language',
        'important concepts across the term', 'main details during class talks',
        'unfamiliar words without heavy stress'
      ];
      return polishSentence(`${pickRandom(habits)} ${pickRandom(verbs)} ${pickRandom(ends)}`, false);
    },
    () => {
      const agencies = [
        'Public health clinics', 'Regional transit agencies', 'City water offices',
        'Local library branches', 'Neighborhood community centers'
      ];
      const actions = [
        'published clearer online schedules', 'updated simple safety instructions',
        'improved older public facilities', 'trained extra front desk staff',
        'extended weekend opening hours'
      ];
      const purposes = [
        'so local families can plan ahead', 'to give busy residents faster support',
        'before visitor demand grows this summer', 'for new students arriving this fall'
      ];
      return polishSentence(`${pickRandom(agencies)} ${pickRandom(actions)} ${pickRandom(purposes)}`, false);
    },
    () => {
      const openers = [
        'Though the assignment looked difficult early,',
        'Although our schedule shifted twice Monday,',
        'While initial survey scores looked slightly low,',
        'Although lab supplies arrived days late,'
      ];
      const closes = [
        'our small team met Friday deadlines',
        'student writers finished chapters smoothly',
        'every presenter showed clear slides Tuesday',
        'technicians finished repairs ahead of time'
      ];
      return polishSentence(`${pickRandom(openers)} ${pickRandom(closes)}`, false);
    },
    () => {
      const stems = [
        'Why do rural clinics now offer weekend',
        'What happens when towns ignore aging sea',
        'How did museum staff draw younger guests',
        'When should graduating seniors submit forms for'
      ];
      const ends = [
        'checkups for families far from hospitals',
        'walls along busy oceanfront boat docks',
        'without turning galleries into noisy arcades',
        'paid internships toward spring degree credits'
      ];
      const i = Math.floor(Math.random() * stems.length);
      return polishSentence(`${stems[i]} ${ends[i]}`, true);
    },
    () => {
      const groups = [
        'Growing fresh herbs inside sunny windows',
        'Checking train alerts before leaving home',
        'Carrying steel bottles rather than plastic',
        'Teaching younger students bike safety rules'
      ];
      const payoffs = [
        'adds real flavor to weekday home dinners',
        'helps commuters avoid delays on busy trains',
        'cuts litter sharply across parks and fields',
        'encourages steady riding along quiet town streets'
      ];
      const i = Math.floor(Math.random() * groups.length);
      return polishSentence(`${groups[i]} ${payoffs[i]}`, false);
    },
    () => {
      const intros = [
        'Recent library surveys show evening visits',
        'Contrary to doubts, downtown walking plazas',
        'Through stormy autumn weeks, island crews',
        'Among college graduates surveyed, practical budget'
      ];
      const conclusions = [
        'rose twenty percent after late hours started',
        'boosted weekly sales at small family bakeries',
        'worked extra shifts keeping ferry routes moving',
        'courses ranked among their most useful classes'
      ];
      const i = Math.floor(Math.random() * intros.length);
      return polishSentence(`${intros[i]} ${conclusions[i]}`, false);
    }
  ],

  // Level 5 (C2): 13-15 words — sophisticated natural spoken syntax (strictly <= 15 words)
  5: [
    () => {
      const subjects = [
        'Carefully managing urban growth', 'Planning modern public transit',
        'Maintaining historic public buildings', 'Protecting coastal wetland parks',
        'Improving city recycling programs'
      ];
      const bridges = [
        'requires steady cooperation between', 'depends on clear communication among',
        'creates lasting practical benefits for', 'remains an important priority for'
      ];
      const stakeholders = [
        'city planners and local neighborhood groups',
        'public agencies and everyday working residents',
        'municipal leaders and engaged resident groups',
        'regional engineers and small business owners'
      ];
      return polishSentence(`${pickRandom(subjects)} ${pickRandom(bridges)} ${pickRandom(stakeholders)}`, false);
    },
    () => {
      const triggers = [
        'Once electric buses replace older diesel coaches,',
        'Because faster trains lower daily highway congestion,',
        'When towns add shaded bike paths downtown,',
        'Whenever cleaner transit links suburbs with downtown,'
      ];
      const results = [
        'local air stays cleaner through warm summers',
        'residents enjoy quieter streets during evening commutes',
        'fewer commuters sit idle in morning traffic',
        'families save money on weekly fuel costs'
      ];
      return polishSentence(`${pickRandom(triggers)} ${pickRandom(results)}`, false);
    },
    () => {
      const roles = [
        'Experienced project managers', 'Thoughtful community organizers',
        'Skilled science communicators', 'Patient classroom instructors',
        'Dedicated museum curators'
      ];
      const methods = [
        'often build lasting agreement through',
        'usually strengthen team cooperation through',
        'regularly solve difficult disagreements through',
        'consistently earn broad public trust through'
      ];
      const approaches = [
        'honest discussion rather than strict top-down orders',
        'clear language instead of confusing technical jargon',
        'patient listening across diverse local neighborhood groups',
        'transparent evidence rather than vague policy promises',
        'open workshops instead of rushed private meetings'
      ];
      return polishSentence(`${pickRandom(roles)} ${pickRandom(methods)} ${pickRandom(approaches)}`, false);
    },
    () => {
      const statements = [
        'Relying only on standardized test scores often gives educators an incomplete view of student progress',
        'Clear and simple wording makes complex public health guidance far easier for families to follow',
        'Regrowing diverse native forests allows deep tree roots to hold fragile hillside soil in place',
        'Even after early doubts from senior reviewers, the research team confirmed their original experimental findings',
        'Unless city officials introduce fairer housing rules soon, young families may struggle near downtown workplaces',
        'Sharing accurate research data across borders helps medical teams respond faster to new seasonal illnesses'
      ];
      return polishSentence(pickRandom(statements), false);
    },
    () => {
      const setups = [
        'Contrary to doubts, shaded bike paths downtown',
        'Rather than tossing broken tools, repair workshops',
        'Instead of only using written quizzes, teachers',
        'Before building wider highway lanes, transit planners compare'
      ];
      const ends = [
        'boosted corner bakery sales across nearby districts',
        'teach neighbors practical ways to fix appliances',
        'invite students to discuss everyday cultural topics',
        'how regional train lines move riders cheaply'
      ];
      const i = Math.floor(Math.random() * setups.length);
      return polishSentence(`${setups[i]} ${ends[i]}`, false);
    },
    () => {
      const qs = [
        'Why do city architects save brick walls while upgrading',
        'How can small museums welcome crowds without losing',
        'How much do flexible morning shifts cut traffic jams',
        'What lessons can builders learn from wooden homes that'
      ];
      const ends = [
        'old pipes and wiring inside halls',
        'scholarly depth behind their permanent galleries',
        'across crowded bridges during winter commutes',
        'survived fierce storms along northern shores'
      ];
      const i = Math.floor(Math.random() * qs.length);
      return polishSentence(`${qs[i]} ${ends[i]}`, true);
    }
  ]
};

const LISTEN_TYPE_CURATED_EXTRA = {
  1: [
    'I forgot my jacket at home.',
    'The coffee tastes very fresh today.',
    'Who left this blue folder here?',
    'Winter arrives early in this town.',
    'My neighbor walks two friendly dogs.',
    'We booked three window seats together.',
    'That green backpack looks quite heavy.',
    'Everyone cheered after the short speech.',
    'Have you met our new neighbor?',
    'Dark clouds are gathering quickly outside.',
    'Her sister plays piano after school.',
    'Those tomatoes look ripe and sweet.',
    'Dinner will be ready very soon.',
    'Why did the alarm ring twice?',
    'A bright rainbow appeared above town.',
    'Someone knocked loudly on the door.',
    'This warm blanket feels remarkably soft.',
    'Most passengers waited calmly inside.',
    'Please keep the hallway door shut.',
    'They planted yellow tulips near the gate.'
  ],
  2: [
    'I usually brew green tea before opening my laptop.',
    'Heavy traffic near the bridge slowed down morning commuters.',
    'Have you already chosen a topic for Tuesday?',
    'A friendly cashier helped us pack the groceries quickly.',
    'Warm sunlight streamed through the kitchen window all morning.',
    'Several students stayed late to rehearse their group presentation.',
    'Remember to zip your backpack before walking outside today.',
    'The downtown bookstore ordered fifty extra copies last week.',
    'Nobody noticed that the garden gate was left open.',
    'Wearing comfortable shoes makes city walking tours much nicer.',
    'My cousin taught herself basic Spanish during college.',
    'Both elevators in the apartment building are working again.',
    'Spring flowers always bring bright color to quiet streets.',
    'Would anyone like an extra cup of black coffee?',
    'Cleaning out the old closet took the entire afternoon.',
    'That new restaurant serves warm soup and crusty bread.',
    'Passengers should keep their boarding passes ready for inspection.',
    'Her painting won second prize at the county fair.',
    'Almost everyone agreed that the short film ended nicely.',
    'Our dog always waits patiently beside the front window.'
  ],
  3: [
    'The campus orchestra performed an inspiring concert for graduating seniors.',
    'Instead of driving downtown, we decided to take the subway.',
    'Have you visited the botanical garden since the new greenhouse opened?',
    'Reading mystery novels on rainy evenings helps many people unwind quickly.',
    'Several apartment buildings along Oak Avenue installed solar water heaters.',
    'An early frost damaged half the apple crop across rural valleys.',
    'Why do most tourists prefer visiting coastal towns during early autumn?',
    'Writing down a short grocery list keeps shoppers from forgetting essentials.',
    'Our biology professor brought three interesting fossils into the morning lecture.',
    'Without proper ventilation, small basement rooms easily feel damp in summer.',
    'Many runners stretch carefully before jogging along the shaded river trail.',
    'Someone hung handmade paper lanterns across the quiet brick courtyard.',
    'Switching off unnecessary computer screens saves electricity overnight in large offices.',
    'A sudden power failure forced the corner bakery to close early.',
    'Did the travel agent confirm which hotel includes free airport shuttles?',
    'Cooking homemade meals together teaches young children healthy kitchen habits early.',
    'Narrow cobblestone lanes wind steeply upward toward the old hilltop clock tower.',
    'Volunteers sorted donated winter coats inside the crowded gymnasium every afternoon.',
    'Fresh mountain air made our morning hike feel remarkably refreshing.',
    'Everyone applauded warmly when the retired coach walked onto the stage.'
  ],
  4: [
    'Because the mountain trail stayed muddy after rainfall, hikers turned back early.',
    'Neighborhood residents signed a petition asking the city for slower traffic speeds.',
    'Can someone explain why the regional train schedule keeps changing every month?',
    'Packing light clothing layers lets travelers adjust easily when coastal winds arrive.',
    'During the annual art fair, local potters demonstrated traditional clay glazing methods.',
    'Freshly roasted beans gave the small diner a warm, welcoming aroma outside.',
    'Parents often encourage high school students to explore several careers before graduation.',
    'Moving the weekly farmers market indoors protected fresh vegetables from freezing winds.',
    'Anyone borrowing lab equipment must record their full name on the sheet.',
    'Long-distance buses usually depart much earlier on holiday weekends than normal weekdays.',
    'Listening actively during group meetings prevents small misunderstandings from growing much larger.',
    'Our chemistry teacher used everyday kitchen ingredients to demonstrate basic acid reactions.',
    'Wide glass windows allow gentle winter sunlight to warm the reading room.',
    'Despite heavy weekend crowds, the museum staff kept ticket lines moving smoothly.',
    'Few travelers realize how dramatically desert temperatures can drop after sunset.',
    'Checking tire pressure once a month noticeably reduces fuel use on highways.',
    'Every applicant should upload two short letters of recommendation before the deadline.',
    'Restoring old wooden benches along the harbor gave visitors better sunset views.',
    'Why did the department postpone its guest lecture until early next semester?',
    'Modern hearing aids filter out background noise while clarifying nearby human voices.'
  ],
  5: [
    'Unless the neighborhood bookstore finds lower rent soon, its owners may move online completely.',
    'Learning how to cook simple pantry meals saves college students money across the semester.',
    'Wait until the afternoon ferry docks completely before stepping onto the narrow wooden pier.',
    'Many coastal towns raise protective dunes each autumn before winter storms reach the shoreline.',
    'Good editors trim unnecessary adjectives so that every important argument stands out with clarity.',
    'Walking twenty minutes right after dinner often helps people sleep more deeply at night.',
    'Whenever sudden fog rolls over the harbor, cargo ships slow down to safe speeds.',
    'Providing reliable childcare near workplaces allows more parents to accept full-time job offers confidently.',
    'Although online reviews seem helpful, talking directly with previous customers gives a clearer picture.',
    'Installing automatic faucets in school restrooms cut daily campus water consumption nearly in half.',
    'Young musicians improve their timing quickly when they practice alongside an experienced ensemble regularly.',
    'Public parks designed with winding paths invite older residents to walk safely every afternoon.',
    'Could anyone explain why the southern highway bridge remained closed long after sunrise today?',
    'Keeping detailed notebooks helps garden owners remember which vegetables thrived during cool rainy summers.',
    'Rather than buying brand-new textbooks every fall, frugal students often trade used editions.',
    'Careful soil testing prevents local farmers from spreading too much fertilizer onto nearby fields.',
    'When airport workers communicate delays honestly, frustrated passengers usually stay much calmer at gates.',
    'Blending traditional brick buildings with shaded walking plazas has made the downtown feel lively.',
    'Before voting on any regional budget plan, committee members examine every expense line carefully.',
    'Shared neighborhood tool sheds help families complete weekend home repairs without buying costly machines.'
  ]
};

const READ_ALOUD_EXTRAS = {
  1: [
    'My brother enjoys riding his bicycle through the quiet park every Sunday morning.',
    'Remember to bring a warm jacket because the evening breeze gets quite chilly.',
    'Our neighborhood bakery opens early and fills the street with fresh bread scents.',
    'Reading twenty pages before sleep helps me relax after a busy work day.'
  ],
  2: [
    'The campus bookstore will offer discounted textbooks during the entire first week of classes.',
    'Turning off unused lights is a simple habit that lowers monthly home utility bills.',
    'Many university students prefer studying near sunny windows rather than inside quiet basement rooms.',
    'A balanced weekly schedule leaves enough time for both academic projects and proper rest.'
  ],
  3: [
    'Public museums play an essential role in keeping regional history accessible to curious visitors.',
    'Expanding reliable passenger rail routes offers commuters an efficient alternative to driving on highways.',
    'Teaching young learners how to manage a monthly budget builds strong financial confidence early.',
    'Practicing small improvements every day often delivers better results than occasional intense weekend study.'
  ],
  4: [
    'Clear multilingual signage helps international travelers navigate crowded airport terminals with confidence and ease.',
    'Urban planners increasingly combine reflective roofs with shaded street trees to cool downtown neighborhoods.',
    'Collaborative science across continents accelerates practical breakthroughs in clean drinking water filtration systems.',
    'Even brief walks through green spaces during lunch breaks measurably sharpen afternoon concentration afterward.'
  ],
  5: [
    'Transparent communication during regional weather emergencies strengthens cooperation between residents and local public services.',
    'Carefully balancing architectural preservation with affordable transit access defines the challenge facing historic metropolitan centers.',
    'Evaluating long-term environmental policies requires weighing immediate economic costs alongside decades of ecological recovery.',
    'When communities invest early in public libraries, residents gain shared spaces for lifelong learning and dialogue.'
  ]
};

const lastLtPatternByLevel = new Map();
const lastRaPatternByLevel = new Map();
const recentLtOpenings = [];

function recordRecentLtOpening(sentence) {
  const first = String(sentence || '').trim().toLowerCase().split(/\s+/)[0] || '';
  if (!first) return;
  recentLtOpenings.push(first);
  if (recentLtOpenings.length > 5) recentLtOpenings.shift();
}

function getOpeningWord(sentence) {
  return String(sentence || '').trim().toLowerCase().split(/\s+/)[0] || '';
}

function generateInfiniteListenType(difficulty = 3, seenIds = new Set(), usedIds = new Set()) {
  const diff = Math.max(1, Math.min(5, Math.round(Number(difficulty) || 3)));
  const [minW, maxW] = LISTEN_TYPE_WORD_RANGES[diff] || [7, 11];
  const curatedPool = shuffleArray(LISTEN_TYPE_CURATED_EXTRA[diff] || []);
  const availableCurated = curatedPool.filter((sentence) => {
    const wc = countWords(sentence);
    if (wc < minW || wc > maxW) return false;
    const id = `inf_lt_c${diff}_${hashSentenceKey(sentence.toLowerCase())}`;
    return !seenIds.has(id) && !usedIds.has(id);
  });

  // Blend natural standalone curated sentences (~55%) with combinatorial structures for wide variety
  if (availableCurated.length > 0 && Math.random() < 0.55) {
    const freshOpening = availableCurated.find((s) => !recentLtOpenings.includes(getOpeningWord(s)));
    const picked = freshOpening || availableCurated[0];
    const id = `inf_lt_c${diff}_${hashSentenceKey(picked.toLowerCase())}`;
    recordRecentLtOpening(picked);
    return {
      id,
      type: 'listen_type',
      difficulty: diff,
      sentence: picked,
      isInfiniteGenerated: true
    };
  }

  const builders = LT_PATTERNS[diff] || LT_PATTERNS[3];
  const lastIdx = lastLtPatternByLevel.get(diff);
  const allIndices = builders.map((_, i) => i);
  const preferredOrder = shuffleArray(allIndices.filter((i) => i !== lastIdx));
  if (lastIdx !== undefined && allIndices.includes(lastIdx)) preferredOrder.push(lastIdx);

  let fallbackCandidate = null;
  for (let pass = 0; pass < 10; pass++) {
    for (const idx of preferredOrder) {
      const sentence = builders[idx]();
      if (!sentence || /\d/.test(sentence)) continue;
      const wc = countWords(sentence);
      if (wc < minW || wc > maxW) continue;
      const id = `inf_lt_L${diff}_${hashSentenceKey(sentence.toLowerCase())}`;
      if (seenIds.has(id) || usedIds.has(id)) continue;
      if (!fallbackCandidate) fallbackCandidate = { id, idx, sentence };
      if (recentLtOpenings.includes(getOpeningWord(sentence))) continue;
      lastLtPatternByLevel.set(diff, idx);
      recordRecentLtOpening(sentence);
      return {
        id,
        type: 'listen_type',
        difficulty: diff,
        sentence,
        isInfiniteGenerated: true
      };
    }
    preferredOrder.push(...shuffleArray(allIndices));
  }
  if (fallbackCandidate) {
    lastLtPatternByLevel.set(diff, fallbackCandidate.idx);
    recordRecentLtOpening(fallbackCandidate.sentence);
    return {
      id: fallbackCandidate.id,
      type: 'listen_type',
      difficulty: diff,
      sentence: fallbackCandidate.sentence,
      isInfiniteGenerated: true
    };
  }
  if (availableCurated.length > 0) {
    const picked = availableCurated[0];
    recordRecentLtOpening(picked);
    return {
      id: `inf_lt_c${diff}_${hashSentenceKey(picked.toLowerCase())}`,
      type: 'listen_type',
      difficulty: diff,
      sentence: picked,
      isInfiniteGenerated: true
    };
  }
  return pickQuestionFromBank('listen_type', diff, usedIds, { seenIds });
}

function generateInfiniteReadAloud(difficulty = 3, seenIds = new Set(), usedIds = new Set()) {
  const diff = Math.max(1, Math.min(5, Math.round(Number(difficulty) || 3)));
  const [minW, maxW] = READ_ALOUD_WORD_RANGES[diff] || [10, 15];
  const bankExtras = shuffleArray(READ_ALOUD_EXTRAS[diff] || READ_ALOUD_EXTRAS[3]);
  const builders = LT_PATTERNS[Math.min(5, Math.max(2, diff + 1))] || LT_PATTERNS[3];
  const lastIdx = lastRaPatternByLevel.get(diff);
  const indices = shuffleArray(builders.map((_, i) => i).filter((i) => i !== lastIdx));
  if (lastIdx !== undefined && builders[lastIdx]) indices.push(lastIdx);

  if (Math.random() < 0.4) {
    for (const sentence of bankExtras) {
      const wc = countWords(sentence);
      if (wc < minW || wc > maxW) continue;
      const id = `inf_ra_L${diff}_${hashSentenceKey(sentence.toLowerCase())}`;
      if (seenIds.has(id) || usedIds.has(id)) continue;
      return { id, type: 'read_aloud', difficulty: diff, sentence, isInfiniteGenerated: true };
    }
  }

  for (let pass = 0; pass < 8; pass++) {
    for (const idx of indices) {
      const sentence = builders[idx]();
      if (!sentence || /\d/.test(sentence) || sentence.endsWith('?')) continue;
      const wc = countWords(sentence);
      if (wc < minW || wc > maxW) continue;
      const id = `inf_ra_L${diff}_${hashSentenceKey(sentence.toLowerCase())}`;
      if (seenIds.has(id) || usedIds.has(id)) continue;
      lastRaPatternByLevel.set(diff, idx);
      return {
        id,
        type: 'read_aloud',
        difficulty: diff,
        sentence,
        isInfiniteGenerated: true
      };
    }
  }
  return pickQuestionFromBank('read_aloud', diff, usedIds, { seenIds });
}

// ---------------------------------------------------------------------------
// PUBLIC ENTRYPOINT
// ---------------------------------------------------------------------------
export async function generateInfiniteQuestion({
  type,
  difficulty = 3,
  seenIds = new Set(),
  usedIds = new Set(),
  preferReal = null
} = {}) {
  // 1. Live real photos for write_photo / speak_photo
  if (type === 'write_photo' || type === 'speak_photo') {
    try {
      const livePhoto = await fetchLivePhoto({ type, difficulty, seenIds, usedIds });
      if (livePhoto) return livePhoto;
    } catch {}
    return pickQuestionFromBank(type, difficulty, usedIds, { seenIds });
  }

  // 2. Real-DET spoken sentence engines for listen_type & read_aloud (0 ms, CEFR word-count calibrated)
  if (type === 'listen_type') {
    return generateInfiniteListenType(difficulty, seenIds, usedIds);
  }
  if (type === 'read_aloud') {
    return generateInfiniteReadAloud(difficulty, seenIds, usedIds);
  }

  // 3. Live Wikipedia passages for text-based reading/fill tasks
  if (['read_complete', 'fill_blanks', 'interactive_reading'].includes(type)) {
    try {
      const article = await fetchWikiArticle(seenIds, usedIds);
      if (article) {
        let built = null;
        if (type === 'read_complete') built = buildInfiniteCTestFromArticle(article, difficulty);
        else if (type === 'fill_blanks') built = buildInfiniteFillBlanksFromArticle(article, difficulty);
        else if (type === 'interactive_reading') built = buildInfiniteIRFromArticle(article, difficulty);
        if (built) return built;
      }
    } catch {}
    return pickQuestionFromBank(type, difficulty, usedIds, { seenIds });
  }

  // 4. Combinatorial open writing/speaking generators
  const procedural = generateCombinatorialTask(type, difficulty, seenIds, usedIds);
  if (procedural) return procedural;

  // 5. Bank-backed tasks (read_select 1200 verified words, interactive_listening)
  return pickQuestionFromBank(type, difficulty, usedIds, { seenIds, preferReal });
}
