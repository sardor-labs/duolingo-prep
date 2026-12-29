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
  'typography history', 'microfinance', 'behavioral economics', 'game theory',
  'bird migration', 'honeybee ecology', 'coral bleaching', 'kelp forest',
  'mycorrhizal network', 'desert adaptation', 'tundra ecosystem', 'volcanic soil',
  'river delta', 'estuary ecosystem', 'ocean acidification', 'aurora borealis',
  'solar eclipse', 'lunar tide', 'jet stream', 'monsoon climate',
  'cloud formation', 'rain shadow', 'permafrost', 'karst cave',
  'paper recycling', 'glass recycling', 'composting', 'circular economy',
  'vertical farming', 'drip irrigation', 'terrace farming', 'crop rotation',
  'sourdough fermentation', 'tea cultivation', 'cocoa history', 'spice trade',
  'silk road', 'navigation compass', 'lighthouse history', 'canal lock',
  'windmill history', 'water wheel', 'ceramic pottery', 'stained glass',
  'fresco painting', 'library history', 'braille system', 'sign language',
  'phonetics', 'etymology', 'folk music', 'orchestra acoustics',
  'concert hall', 'origami mathematics', 'fractal geometry', 'fibonacci sequence',
  'solar clock', 'mechanical clock', 'pendulum clock', 'steam engine',
  'bicycle history', 'streetcar history', 'subway system', 'ferry transport',
  'public park', 'community garden', 'urban beekeeping', 'greenway trail'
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
  const offset = Math.floor(Math.random() * 16);
  const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(topic)}&gsrlimit=6&gsroffset=${offset}&prop=extracts&explaintext=1&exchars=1800&format=json&origin=*`;
  const resp = await fetchWithTimeout(url, { timeoutMs: 3000 });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  const pages = shuffleArray(Object.values(data.query?.pages || {}));

  for (const p of pages) {
    const id = `wiki_${p.pageid}`;
    const rcId = `live_rc_${p.pageid}`;
    const irId = `live_ir_${p.pageid}`;
    if (
      seenIds.has(id) || usedIds.has(id) ||
      seenIds.has(rcId) || usedIds.has(rcId) ||
      seenIds.has(irId) || usedIds.has(irId)
    ) continue;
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
    if (/^[a-z]{4,11}$/.test(tokens[i])) wordIndices.push(i);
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
    id: `live_rc_${article.pageid}`,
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
const MAX_LT_WORD_LEN = 11;

const LISTEN_TYPE_SPECS = {
  1: { minW: 3, maxW: 6, maxChars: 38 },
  2: { minW: 5, maxW: 8, maxChars: 54 },
  3: { minW: 7, maxW: 9, maxChars: 66 },
  4: { minW: 8, maxW: 10, maxChars: 76 },
  5: { minW: 9, maxW: 12, maxChars: 86 }
};

const READ_ALOUD_WORD_RANGES = {
  1: [7, 12],
  2: [8, 13],
  3: [9, 14],
  4: [10, 15],
  5: [10, 16]
};

function isValidListenTypeSentence(sentence, spec) {
  if (!sentence || /\d/.test(sentence)) return false;
  if (sentence.length > spec.maxChars) return false;
  const wc = countWords(sentence);
  if (wc < spec.minW || wc > spec.maxW) return false;
  const words = sentence.match(/[A-Za-z]+/g) || [];
  if (words.some((w) => w.length > MAX_LT_WORD_LEN)) return false;
  return true;
}

const LT_PATTERNS = {
  // Level 1 (A1-A2): 3-6 words, <= 38 chars
  1: [
    () => {
      const leads = ['Please', 'Can you', 'Could you'];
      const acts = ['open the door', 'wait right here', 'call me back', 'close that window', 'bring a pen', 'check the time'];
      const lead = pickRandom(leads);
      return polishSentence(`${lead} ${pickRandom(acts)}`, lead !== 'Please');
    },
    () => {
      const subs = ['The bus', 'Our train', 'Her flight', 'That ferry', 'The cab'];
      const verbs = ['is here', 'left early', 'arrived late', 'runs daily', 'stops nearby'];
      return polishSentence(`${pickRandom(subs)} ${pickRandom(verbs)}`, false);
    },
    () => {
      const subs = ['He', 'She', 'They', 'We', 'My friend'];
      const acts = ['likes hot tea', 'reads at night', 'walks to work', 'plays chess well', 'lives near us'];
      return polishSentence(`${pickRandom(subs)} ${pickRandom(acts)}`, false);
    },
    () => {
      const objs = ['This soup', 'That bag', 'Her coat', 'The room', 'Your desk'];
      const adjs = ['looks clean', 'feels warm', 'is too heavy', 'seems fair', 'costs ten bucks'];
      return polishSentence(`${pickRandom(objs)} ${pickRandom(adjs)}`, false);
    },
    () => {
      const acts = ['pack a coat', 'lock the gate', 'eat lunch', 'see the film', 'find the key'];
      const who = ['you', 'he', 'she', 'they'];
      return polishSentence(`Did ${pickRandom(who)} ${pickRandom(acts)}`, true);
    },
    () => {
      const places = ['at noon', 'after class', 'right now', 'by five', 'next week'];
      const stems = ['We meet', 'They start', 'Class ends', 'Doors open', 'Lunch begins'];
      return polishSentence(`${pickRandom(stems)} ${pickRandom(places)}`, false);
    }
  ],

  // Level 2 (B1): 5-8 words, <= 54 chars
  2: [
    () => {
      const leads = ['Could you', 'Please', 'Try to', 'Remember to'];
      const acts = ['save your notes', 'bring your ID card', 'lock the back door', 'email the form', 'check the schedule', 'wash those apples'];
      const times = ['before noon', 'tonight', 'after lunch', 'on Friday', 'right away'];
      const lead = pickRandom(leads);
      return polishSentence(`${lead} ${pickRandom(acts)} ${pickRandom(times)}`, lead === 'Could you');
    },
    () => {
      const events = ['Our bus was late', 'Two flights were delayed', 'The game was moved', 'That trip was paused'];
      const reasons = ['because of rain', 'due to thick fog', 'by strong winds', 'until tomorrow'];
      return polishSentence(`${pickRandom(events)} ${pickRandom(reasons)}`, false);
    },
    () => {
      const subs = ['Local bakers', 'Our neighbors', 'Young students', 'Park workers'];
      const acts = ['sell warm bread', 'plant small trees', 'clean the path', 'hold weekly games'];
      const when = ['every Sunday', 'near the square', 'in the spring', 'after five'];
      return polishSentence(`${pickRandom(subs)} ${pickRandom(acts)} ${pickRandom(when)}`, false);
    },
    () => {
      const habits = ['A short walk', 'Fresh water', 'Good sleep', 'Daily reading'];
      const res = ['helps clear my mind', 'keeps you alert', 'lowers daily stress', 'builds strong focus'];
      return polishSentence(`${pickRandom(habits)} ${pickRandom(res)}`, false);
    },
    () => {
      const stems = ['Where did you leave', 'Did anyone find', 'Who took home'];
      const items = ['my blue scarf', 'the room keys', 'our spare map', 'that brown coat', 'his small bag'];
      return polishSentence(`${pickRandom(stems)} ${pickRandom(items)}`, true);
    },
    () => {
      const who = ['I hope to', 'We plan to', 'She wants to', 'They need to'];
      const goals = ['paint the hall', 'rent a bike', 'cook warm soup', 'visit the coast', 'fix that chair'];
      const when = ['this weekend', 'next week', 'tomorrow', 'very soon'];
      return polishSentence(`${pickRandom(who)} ${pickRandom(goals)} ${pickRandom(when)}`, false);
    }
  ],

  // Level 3 (B2): 7-9 words, <= 66 chars
  3: [
    () => {
      const leads = ['Before leaving home,', 'Before the trip,', 'After the talk,'];
      const acts = ['please lock the side window', 'check the train times online', 'pack a light rain jacket', 'write down your main ideas'];
      return polishSentence(`${pickRandom(leads)} ${pickRandom(acts)}`, false);
    },
    () => {
      const subs = ['Public libraries', 'Local clubs', 'City schools', 'Art centers'];
      const vps = ['offer free classes', 'host study groups', 'open quiet rooms', 'run evening talks'];
      const end = ['for local guests', 'every week', 'during the winter', 'after school hours'];
      return polishSentence(`${pickRandom(subs)} ${pickRandom(vps)} ${pickRandom(end)}`, false);
    },
    () => {
      const pairs = [
        ['Taking the subway', 'saves time during rush hour'],
        ['Writing short notes', 'helps you recall key terms'],
        ['Walking to class', 'keeps your energy up daily'],
        ['Packing light bags', 'makes air travel much easier']
      ];
      const p = pickRandom(pairs);
      return polishSentence(`${p[0]} often ${p[1]}`, false);
    },
    () => {
      const qs = ['Do you know when', 'Can you tell me when', 'Did you ask when'];
      const body = ['the museum opens today', 'our next train leaves', 'the shop closes tonight', 'class starts tomorrow'];
      return polishSentence(`${pickRandom(qs)} ${pickRandom(body)}`, true);
    },
    () => {
      const starts = ['We left early to', 'She studied hard to', 'They saved money to', 'He woke up early to'];
      const ends = ['avoid the evening traffic', 'pass the final exam', 'buy a used bicycle', 'catch the morning boat'];
      return polishSentence(`${pickRandom(starts)} ${pickRandom(ends)}`, false);
    },
    () => {
      const topics = ['Warm sunlight filled', 'Heavy snow covered', 'Soft music filled', 'Cool breezes swept'];
      const where = ['the small kitchen all day', 'every quiet park bench', 'the bright corner room', 'along the sandy beach'];
      return polishSentence(`${pickRandom(topics)} ${pickRandom(where)}`, false);
    }
  ],

  // Level 4 (C1): 8-10 words, <= 76 chars
  4: [
    () => {
      const pairs = [
        ['Although it rained all morning,', 'the street fair stayed busy'],
        ['Even though seats were tight,', 'everyone heard the speaker clearly'],
        ['While online guides help a lot,', 'asking a tutor works faster'],
        ['Since the bridge closed early,', 'drivers took the river ferry']
      ];
      const p = pickRandom(pairs);
      return polishSentence(`${p[0]} ${p[1]}`, false);
    },
    () => {
      const reps = ['City staff noted that', 'Recent surveys show that', 'Local guides said that', 'Our teacher noted that'];
      const fins = [
        'new bike lanes make riding safer',
        'short breaks sharpen daily memory',
        'shaded trees cool busy streets fast',
        'clear maps help visitors save time',
        'good sleep raises test scores'
      ];
      return polishSentence(`${pickRandom(reps)} ${pickRandom(fins)}`, false);
    },
    () => {
      const subs = ['Coastal towns', 'Small shops', 'City parks', 'Local farms'];
      const acts = ['built stronger sea walls', 'switched to paper bags', 'added wider walking paths', 'planted native wild grass'];
      const why = ['before winter storms hit', 'to cut plastic waste', 'for safer evening walks', 'to shelter honey bees'];
      const i = Math.floor(Math.random() * subs.length);
      return polishSentence(`${subs[i]} ${acts[i]} ${why[i]}`, false);
    },
    () => {
      const qs = [
        'Why did the team move the final review?',
        'How long have you lived near the harbor?',
        'Which bus goes directly to the main square?',
        'When should we send back the signed lease?'
      ];
      return pickRandom(qs);
    },
    () => {
      const acts = ['Reviewing notes right after class', 'Eating balanced meals at noon', 'Speaking aloud for ten minutes', 'Setting clear goals each Monday'];
      const res = ['helps lock in new ideas', 'keeps your focus steady', 'builds fluency much faster', 'reduces stress all week'];
      const i = Math.floor(Math.random() * acts.length);
      return polishSentence(`${acts[i]} ${res[i]}`, false);
    },
    () => {
      const starts = ['The new museum wing', 'Our downtown train line', 'The corner bookshop', 'That old stone bridge'];
      const tails = [
        'opens to guests next Tuesday morning',
        'now runs every ten minutes daily',
        'hosts free author talks on Fridays',
        'was repaired after last winter flood'
      ];
      const i = Math.floor(Math.random() * starts.length);
      return polishSentence(`${starts[i]} ${tails[i]}`, false);
    }
  ],

  // Level 5 (C2): 9-12 words, <= 86 chars, NO word > 11 chars
  5: [
    () => {
      const reps = ['Experts warn that', 'Studies show that', 'Data suggests that', 'Reports confirm that'];
      const fins = [
        'warmer seas shift fish routes closer to shore',
        'small habits often shape long-term health results',
        'quiet offices help workers solve hard tasks faster',
        'green roofs cut cooling bills during hot summers',
        'clear signage makes busy stations easier to use'
      ];
      return polishSentence(`${pickRandom(reps)} ${pickRandom(fins)}`, false);
    },
    () => {
      const pairs = [
        ['Even after early doubts,', 'the team confirmed the original lab results'],
        ['Unless rents drop soon,', 'small shops may leave the town center'],
        ['Once solar panels went up,', 'power bills fell by nearly a third'],
        ['Although funds stayed tight,', 'the stage group put on four shows']
      ];
      const p = pickRandom(pairs);
      return polishSentence(`${p[0]} ${p[1]}`, false);
    },
    () => {
      const starts = ['Relying only on test scores', 'Sharing raw data with peers', 'Planting trees along rivers', 'Adding safe bike routes'];
      const ends = [
        'hides real growth in daily class work',
        'helps other teams verify each finding fast',
        'keeps loose soil stable during heavy rain',
        'cuts traffic noise across crowded streets'
      ];
      const i = Math.floor(Math.random() * starts.length);
      return polishSentence(`${starts[i]} ${ends[i]}`, false);
    },
    () => {
      const qs = [
        'How can cities grow while keeping parks affordable for all?',
        'Why do calm talks solve conflicts better than strict rules?',
        'What helps new voters judge complex plans before voting?',
        'When should town councils upgrade older pipes under streets?'
      ];
      return pickRandom(qs);
    },
    () => {
      const starts = ['Before launching a big project,', 'Instead of buying new tools,', 'Without steady funding from grants,', 'After checking every detail,'];
      const ends = [
        'listen closely to the people who use it',
        'repairing older gear saves cash and waste',
        'rural clinics struggle to keep staff longer',
        'our editor approved the draft for print'
      ];
      const i = Math.floor(Math.random() * starts.length);
      return polishSentence(`${starts[i]} ${ends[i]}`, false);
    },
    () => {
      const statements = [
        'Plain language makes public advice far easier for all to follow',
        'Local libraries remain vital spaces for quiet study and growth',
        'Strong transit links give workers real options beyond driving',
        'Clean water rules protect both wildlife and city drinking wells'
      ];
      return polishSentence(pickRandom(statements), false);
    }
  ]
};

const LISTEN_TYPE_CURATED_EXTRA = {
  // Level 1: 30 brand-new short spoken sentences (3-6 words, <= 38 chars)
  1: [
    'This seems fair.',
    'They left early.',
    'Wait by the gate.',
    'Check your front pocket.',
    'The tea is hot.',
    'We won that match.',
    'Her watch stopped again.',
    'Please close the blinds.',
    'Birds sing at dawn.',
    'My bag feels light.',
    'He missed the bus.',
    'Take the next turn.',
    'Let us rest now.',
    'The soup smells great.',
    'Snow fell all night.',
    'Save me a seat.',
    'I lost my glove.',
    'Her phone rang twice.',
    'Keep the door shut.',
    'Blue suits you well.',
    'Walk on the path.',
    'Turn down the music.',
    'Is this seat free?',
    'Who made this cake?',
    'Where is the map?',
    'May I sit here?',
    'Are you ready yet?',
    'Did the bell ring?',
    'Our dog slept outside.',
    'Fresh bread sells fast.'
  ],
  // Level 2: 30 brand-new crisp sentences (5-8 words, <= 54 chars)
  2: [
    'Our bus was late because of rain.',
    'She hung her coat by the front door.',
    'We bought fresh apples at the market.',
    'Please bring a notebook to class today.',
    'His bike tire went flat this morning.',
    'The library opens at eight every day.',
    'I set my alarm for six thirty.',
    'Their flights landed half an hour early.',
    'Remember to water those plants on Monday.',
    'A warm wind blew across the lake.',
    'He wrote his address on the envelope.',
    'We shared a small table near window.',
    'Nobody answered when I rang the bell.',
    'She reads ten pages before going asleep.',
    'Our team practiced after lunch on Friday.',
    'Dark clouds moved quickly across the bay.',
    'My keys were hiding under the sofa.',
    'You should wear gloves in cold weather.',
    'The shop closes early on winter Sundays.',
    'He packed two extra shirts for travel.',
    'Could you pass me that blue folder?',
    'Did you lock the back porch door?',
    'Have they picked a date for dinner?',
    'What time does the evening train leave?',
    'Why is the hallway light still on?',
    'Fresh herbs make simple soup taste rich.',
    'My sister cooks rice very well now.',
    'The puppy chased leaves around the yard.',
    'Workers fixed the broken bench this week.',
    'Children painted bright stars on the wall.'
  ],
  // Level 3: 30 brand-new natural sentences (7-9 words, <= 66 chars)
  3: [
    'We left early to avoid the evening traffic.',
    'The art room stays sunny all afternoon long.',
    'He forgot to charge his laptop last night.',
    'Local singers gave a free show last Friday.',
    'Reading out loud helps sharpen your speaking pace.',
    'She borrowed three history books from the desk.',
    'Our street is much quieter on Sunday mornings.',
    'Always save your work before closing the app.',
    'They moved the picnic inside because of wind.',
    'The bakery sells warm rolls until noon today.',
    'Good notes make exam week feel far calmer.',
    'I met my cousin beside the ticket booth.',
    'A short nap helped clear my tired head.',
    'Many riders switched from cars to city trains.',
    'Please label each box before lifting the tape.',
    'We watched the harbor lights turn on slowly.',
    'She plans to start guitar lessons next month.',
    'Clear signs helped us find the right room.',
    'Did you hear when the new pool opens?',
    'How far is your house from the station?',
    'Could someone help carry these heavy paper boxes?',
    'Why did the team skip the morning call?',
    'Winter fog hid the bridge until late noon.',
    'Her new boots kept her feet warm outside.',
    'The chef sliced ripe pears for the salad.',
    'Parking near downtown fills up fast on weekends.',
    'Students lined up calmly outside the lecture hall.',
    'Bright lanterns hung above the narrow brick lane.',
    'He checked the weather app before cycling home.',
    'Our class planted ten young oaks in spring.'
  ],
  // Level 4: 30 brand-new spoken academic/daily sentences (8-10 words, <= 76 chars)
  4: [
    'Although the shop was crowded, we still found seats.',
    'My friend learned basic French before her summer trip.',
    'The driver slowed down as heavy fog rolled in.',
    'Packing light layers helps you handle sudden wind shifts.',
    'City leaders voted to add more downtown bike racks.',
    'She stayed late to polish slides for the review.',
    'Our science club meets every Thursday in room twelve.',
    'Fresh air in the park boosted my mood today.',
    'Writing a short list stops me from buying extras.',
    'Few visitors notice the small clock above the arch.',
    'Because the ferry was full, we waited an hour.',
    'We booked an early train to beat holiday crowds.',
    'Clean water rules keep local rivers safe for fish.',
    'Please send your updated resume before noon on Friday.',
    'Wide windows bring soft daylight into the study hall.',
    'The team fixed the sound issue before guests arrived.',
    'She keeps spare pens inside her yellow desk drawer.',
    'Tall pine trees block strong gusts from the north.',
    'Running every morning helps him sleep deeper at night.',
    'When the alarm rang, everyone walked outside in order.',
    'Can you explain why this chart keeps dropping lower?',
    'Did the guide tell us where to meet later?',
    'Who ordered extra chairs for the Friday staff talk?',
    'How much time do we need to finish editing?',
    'Simple drawings often clarify hard math ideas very fast.',
    'The local market opens earlier during warm summer weeks.',
    'Old stone paths wind slowly up to the tower.',
    'Everyone clapped loudly after the young violinist bowed twice.',
    'Replacing dim bulbs cut power use in our office.',
    'He took the side road to dodge road repairs.'
  ],
  // Level 5: 30 brand-new C1/C2 crisp sentences (9-12 words, <= 86 chars, max word <= 11 letters)
  5: [
    'Public transit works best when trains run on steady schedules.',
    'Even after sharp delays, the crew finished the repair safely.',
    'Plain writing makes hard policy ideas much easier to grasp.',
    'Small parks help cool brick streets on hot July days.',
    'Unless prices fall soon, young buyers will keep renting longer.',
    'Good editors cut extra words so the main point shines.',
    'Solar lamps keep village paths lit long after sunset falls.',
    'Checking facts twice prevents errors from reaching the final page.',
    'When teams listen openly, tough choices happen far more smoothly.',
    'Deep tree roots help hold steep soil during heavy storms.',
    'Sharing old tools with neighbors lowers waste and saves cash.',
    'Although the route took longer, scenic views made it worth trying.',
    'Clear road signs reduce sudden stops near busy school gates.',
    'Once summer heat peaks, demand for cooling rises very sharply.',
    'Strong habits built early often carry students through hard terms.',
    'Quiet reading rooms help busy learners focus without screen noise.',
    'Coastal towns build sand dunes to soften tall winter waves.',
    'Before signing any contract, read the fine print very closely.',
    'Honest updates during delays keep waiting riders far more calm.',
    'Mixing older brick halls with green plazas keeps towns lively.',
    'Daily walks after dinner often help people sleep more soundly.',
    'Why do some rivers run faster after dry winter months?',
    'How can local shops compete fairly with large online stores?',
    'What makes a museum show stick in a visitor memory?',
    'When should towns replace aging water pipes under main roads?',
    'Trade routes shaped which spices grew popular across distant ports.',
    'Glass jars can be melted again without losing their strength.',
    'Sound panels inside halls stop fast music from turning muddy.',
    'Tiny sensors along bridges spot weak steel before cracks grow.',
    'Repair events teach locals practical ways to save broken gear.'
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
  const spec = LISTEN_TYPE_SPECS[diff] || LISTEN_TYPE_SPECS[3];
  const curatedPool = shuffleArray(LISTEN_TYPE_CURATED_EXTRA[diff] || []);
  const availableCurated = curatedPool.filter((sentence) => {
    if (!isValidListenTypeSentence(sentence, spec)) return false;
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
      if (!isValidListenTypeSentence(sentence, spec)) continue;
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
  const [minW, maxW] = READ_ALOUD_WORD_RANGES[diff] || [8, 14];
  const bankExtras = shuffleArray(READ_ALOUD_EXTRAS[diff] || READ_ALOUD_EXTRAS[3]);
  for (const sentence of bankExtras) {
    const wc = countWords(sentence);
    if (wc < minW || wc > maxW) continue;
    const id = `inf_ra_L${diff}_${hashSentenceKey(sentence.toLowerCase())}`;
    if (seenIds.has(id) || usedIds.has(id)) continue;
    return { id, type: 'read_aloud', difficulty: diff, sentence, isInfiniteGenerated: true };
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
