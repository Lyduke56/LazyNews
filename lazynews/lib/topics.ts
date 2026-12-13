// ---------------------------------------------------------------------------
// Topic classification
// Keywords use word-boundary regexes to prevent partial-word false positives
// (e.g. "game" won't match "engagement", "app" won't match "grappling").
// ---------------------------------------------------------------------------

/** The topic of general news feeds; their stories are classified by keyword. */
export const GENERAL_TOPIC = 'World';

const TOPIC_KEYWORDS: Record<string, string[]> = {
  Technology: [
    'ai', 'artificial intelligence', 'tech', 'software', 'hardware', 'apple',
    'google', 'microsoft', 'meta', 'openai', 'robot', 'cyber', 'digital',
    'startup', 'app', 'data', 'cloud', 'chip', 'semiconductor', 'elon',
    'spacex', 'tesla', 'nvidia', 'quantum', 'programming', 'developer',
  ],
  Politics: [
    'president', 'election', 'vote', 'congress', 'senate', 'parliament',
    'minister', 'government', 'policy', 'democrat', 'republican', 'trump',
    'biden', 'white house', 'kremlin', 'nato', 'united nations',
    'diplomacy', 'sanction', 'treaty', 'legislation',
  ],
  Business: [
    'market', 'stock', 'economy', 'gdp', 'inflation', 'trade', 'bank',
    'investment', 'corporate', 'earnings', 'revenue', 'profit',
    'merger', 'acquisition', 'ipo', 'interest rate', 'recession',
    'oil', 'energy', 'finance', 'cryptocurrency', 'bitcoin',
  ],
  Sports: [
    'match', 'team', 'player', 'coach', 'league', 'tournament',
    'championship', 'olympic', 'nba', 'nfl', 'soccer', 'football',
    'basketball', 'tennis', 'golf', 'cricket', 'athlete',
  ],
  Entertainment: [
    'movie', 'film', 'music', 'album', 'celebrity', 'actor', 'director',
    'award', 'oscar', 'grammy', 'netflix', 'disney', 'concert', 'artist',
    'song', 'streaming', 'box office',
  ],
  Health: [
    'health', 'medical', 'hospital', 'doctor', 'drug', 'vaccine', 'disease',
    'cancer', 'mental health', 'fda', 'pandemic', 'virus', 'outbreak',
    'clinical', 'diet', 'exercise', 'surgery', 'medicine',
  ],
  Science: [
    'science', 'nasa', 'space', 'planet', 'climate', 'environment',
    'species', 'gene', 'dna', 'physics', 'chemistry', 'biology', 'fossil',
    'discovery', 'experiment', 'universe', 'ocean', 'atmosphere', 'carbon',
  ],
};

/** Every topic a story can have, in the order the topic filters show them. */
export const TOPICS: string[] = [...Object.keys(TOPIC_KEYWORDS), GENERAL_TOPIC];

// Pre-compile regexes once at module load for performance
const TOPIC_REGEXES: [string, RegExp[]][] = Object.entries(TOPIC_KEYWORDS).map(([topic, keywords]) => [
  topic,
  keywords.map((kw) => new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')),
]);

// A keyword in the title counts more than one in the summary, and a topic needs
// MIN_SCORE points, so a single passing mention in the summary is not enough.
const TITLE_POINTS = 2;
const SUMMARY_POINTS = 1;
const MIN_SCORE = 2;

/**
 * Pick a story's topic. A section feed (Sport, Business, …) already says what its
 * stories are about, so its topic is kept. Stories from general feeds are scored
 * against every topic's keywords; the highest score wins, ties go to the topic
 * listed first, and a story that scores too low stays in the general topic.
 */
export function classifyTopic(title: string, summary: string, feedTopic: string): string {
  if (feedTopic !== GENERAL_TOPIC) return feedTopic;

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
