// ---------------------------------------------------------------------------
// Topic classification
// Keywords use word-boundary regexes to prevent partial-word false positives
// (e.g. "game" won't match "engagement", "app" won't match "grappling"); a
// trailing "s" or "es" is allowed, so "player" also matches "players".
//
// Words with a common second meaning are left out or given as phrases:
// "team" (rescue team), "match" (DNA match), "coach" (a bus in the UK),
// "exercise" (military exercise), "drug" (the drug war), "space" (no space),
// "director" (company director), "policy" (monetary policy), "data", "energy".
// ---------------------------------------------------------------------------

/** International general news; its stories are classified by keyword. */
export const GENERAL_TOPIC = 'World';
/** Philippine general news; also classified by keyword. */
export const LOCAL_TOPIC = 'Philippines';

const GENERAL_TOPICS = new Set([GENERAL_TOPIC, LOCAL_TOPIC]);

const TOPIC_KEYWORDS: Record<string, string[]> = {
  Technology: [
    'ai', 'artificial intelligence', 'tech', 'technology', 'software', 'hardware', 'apple',
    'google', 'microsoft', 'meta', 'openai', 'robot', 'cyber', 'cybersecurity', 'hacker',
    'startup', 'app', 'smartphone', 'cloud computing', 'chip', 'chipmaker', 'semiconductor',
    'spacex', 'tesla', 'nvidia', 'quantum computing', 'programming', 'developer',
    'social media', 'tiktok', 'internet',
  ],
  Politics: [
    'president', 'election', 'vote', 'voter', 'congress', 'senate', 'senator', 'parliament',
    'minister', 'prime minister', 'lawmaker', 'democrat', 'republican', 'trump',
    'white house', 'kremlin', 'nato', 'united nations', 'diplomacy', 'sanction',
    'treaty', 'legislation', 'impeachment', 'comelec', 'malacañang', 'malacanang',
    'marcos', 'duterte', 'ombudsman', 'house speaker', 'cabinet',
  ],
  Business: [
    'market', 'stock', 'stock market', 'economy', 'gdp', 'inflation', 'tariff', 'bank',
    'investment', 'investor', 'earnings', 'revenue', 'profit', 'merger', 'acquisition',
    'ipo', 'interest rate', 'recession', 'oil price', 'finance', 'cryptocurrency',
    'bitcoin', 'peso', 'psei', 'bangko sentral', 'central bank', 'remittance',
  ],
  Sports: [
    'player', 'league', 'tournament', 'championship', 'olympic', 'olympics', 'nba',
    'nfl', 'fifa', 'soccer', 'football', 'basketball', 'tennis', 'golf', 'cricket',
    'athlete', 'boxing', 'volleyball', 'pba', 'uaap', 'ncaa', 'gilas', 'world cup',
    'premier league', 'grand slam', 'formula one', 'head coach', 'medal',
  ],
  Entertainment: [
    'movie', 'film', 'music', 'album', 'celebrity', 'actor', 'actress',
    'oscar', 'grammy', 'netflix', 'disney', 'concert', 'singer', 'song',
    'box office', 'showbiz', 'k-pop', 'teleserye', 'kapamilya', 'kapuso',
  ],
  Health: [
    'health', 'medical', 'hospital', 'doctor', 'nurse', 'vaccine', 'disease',
    'cancer', 'mental health', 'fda', 'pandemic', 'virus', 'outbreak', 'dengue',
    'clinical trial', 'surgery', 'medicine', 'patient', 'obesity', 'philhealth',
  ],
  Science: [
    'science', 'scientist', 'nasa', 'astronaut', 'planet', 'climate', 'climate change',
    'environment', 'species', 'gene', 'dna', 'physics', 'chemistry', 'biology',
    'fossil', 'universe', 'atmosphere', 'carbon', 'emissions', 'telescope',
    'volcano', 'phivolcs', 'pagasa',
  ],
};

/** Every topic a story can have, in the order the topic filters show them. */
export const TOPICS: string[] = [...Object.keys(TOPIC_KEYWORDS), GENERAL_TOPIC, LOCAL_TOPIC];

// Pre-compile regexes once at module load for performance
const TOPIC_REGEXES: [string, RegExp[]][] = Object.entries(TOPIC_KEYWORDS).map(([topic, keywords]) => [
  topic,
  keywords.map((kw) => new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:s|es)?\\b`, 'i')),
]);

// A keyword in the title counts more than one in the summary, and a topic needs
// MIN_SCORE points, so a single passing mention in the summary is not enough.
const TITLE_POINTS = 2;
const SUMMARY_POINTS = 1;
const MIN_SCORE = 2;

/**
 * Pick a story's topic. A section feed (Sport, Business, …) already says what its
 * stories are about, so its topic is kept. Stories from general feeds (World,
 * Philippines) are scored against every topic's keywords; the highest score wins,
 * ties go to the topic listed first, and a story that scores too low keeps the
 * feed's general topic.
 */
export function classifyTopic(title: string, summary: string, feedTopic: string): string {
  if (!GENERAL_TOPICS.has(feedTopic)) return feedTopic;

  let best = feedTopic;
  let bestScore = MIN_SCORE - 1;
  for (const [topic, regexes] of TOPIC_REGEXES) {
    let score = 0;
    for (const re of regexes) {
      if (re.test(title)) score += TITLE_POINTS;
      else if (re.test(summary)) score += SUMMARY_POINTS;
    }
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }
  return best;
}
