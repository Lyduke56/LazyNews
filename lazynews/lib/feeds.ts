// ---------------------------------------------------------------------------
// RSS feed sources. Plain data, so the browser can use it too (for outlet names
// in the preferences dialog).
// ---------------------------------------------------------------------------

export interface Feed {
  url: string;
  /** Shown on every story, e.g. "BBC Technology". */
  name: string;
  /** The publisher, e.g. "BBC"; readers hide stories by outlet. */
  outlet: string;
  /**
   * The section's topic. Stories from general feeds (World, Philippines) are
   * classified by keyword instead; see lib/topics.ts.
   */
  defaultTopic: string;
}

export const RSS_FEEDS: Feed[] = [
  // ── Global ──────────────────────────────────────────────────────────────
  { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', name: 'BBC News', outlet: 'BBC', defaultTopic: 'World' },
  { url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', name: 'BBC Technology', outlet: 'BBC', defaultTopic: 'Technology' },
  { url: 'https://feeds.bbci.co.uk/news/business/rss.xml', name: 'BBC Business', outlet: 'BBC', defaultTopic: 'Business' },
  { url: 'https://feeds.bbci.co.uk/sport/rss.xml', name: 'BBC Sport', outlet: 'BBC', defaultTopic: 'Sports' },
  { url: 'https://feeds.bbci.co.uk/news/health/rss.xml', name: 'BBC Health', outlet: 'BBC', defaultTopic: 'Health' },
  { url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', name: 'BBC Science', outlet: 'BBC', defaultTopic: 'Science' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', name: 'NY Times World', outlet: 'NY Times', defaultTopic: 'World' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml', name: 'NY Times Technology', outlet: 'NY Times', defaultTopic: 'Technology' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml', name: 'NY Times Business', outlet: 'NY Times', defaultTopic: 'Business' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/Health.xml', name: 'NY Times Health', outlet: 'NY Times', defaultTopic: 'Health' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/Science.xml', name: 'NY Times Science', outlet: 'NY Times', defaultTopic: 'Science' },
  { url: 'https://feeds.theguardian.com/theguardian/world/rss', name: 'The Guardian World', outlet: 'The Guardian', defaultTopic: 'World' },
  { url: 'https://feeds.theguardian.com/theguardian/technology/rss', name: 'The Guardian Tech', outlet: 'The Guardian', defaultTopic: 'Technology' },
  { url: 'https://feeds.theguardian.com/theguardian/business/rss', name: 'The Guardian Business', outlet: 'The Guardian', defaultTopic: 'Business' },
  { url: 'https://feeds.theguardian.com/theguardian/sport/rss', name: 'The Guardian Sport', outlet: 'The Guardian', defaultTopic: 'Sports' },
  { url: 'https://feeds.theguardian.com/theguardian/science/rss', name: 'The Guardian Science', outlet: 'The Guardian', defaultTopic: 'Science' },
  { url: 'https://feeds.theguardian.com/theguardian/politics/rss', name: 'The Guardian Politics', outlet: 'The Guardian', defaultTopic: 'Politics' },
  // ── Philippines ─────────────────────────────────────────────────────────
  { url: 'https://www.rappler.com/feed/', name: 'Rappler', outlet: 'Rappler', defaultTopic: 'Philippines' },
  { url: 'https://newsinfo.inquirer.net/feed', name: 'Inquirer News', outlet: 'Inquirer', defaultTopic: 'Philippines' },
  { url: 'https://technology.inquirer.net/feed', name: 'Inquirer Tech', outlet: 'Inquirer', defaultTopic: 'Technology' },
  { url: 'https://business.inquirer.net/feed', name: 'Inquirer Business', outlet: 'Inquirer', defaultTopic: 'Business' },
  { url: 'https://sports.inquirer.net/feed', name: 'Inquirer Sports', outlet: 'Inquirer', defaultTopic: 'Sports' },
  { url: 'https://entertainment.inquirer.net/feed', name: 'Inquirer Entertainment', outlet: 'Inquirer', defaultTopic: 'Entertainment' },
  { url: 'https://www.philstar.com/rss/headlines', name: 'Philstar Headlines', outlet: 'Philstar', defaultTopic: 'Philippines' },
  { url: 'https://www.philstar.com/rss/business', name: 'Philstar Business', outlet: 'Philstar', defaultTopic: 'Business' },
  { url: 'https://www.philstar.com/rss/sports', name: 'Philstar Sports', outlet: 'Philstar', defaultTopic: 'Sports' },
  { url: 'https://data.gmanetwork.com/gno/rss/news/feed.xml', name: 'GMA News', outlet: 'GMA', defaultTopic: 'Philippines' },
  { url: 'https://data.gmanetwork.com/gno/rss/scitech/feed.xml', name: 'GMA SciTech', outlet: 'GMA', defaultTopic: 'Technology' },
  { url: 'https://data.gmanetwork.com/gno/rss/sports/feed.xml', name: 'GMA Sports', outlet: 'GMA', defaultTopic: 'Sports' },
];

/** Every outlet, in feed order. */
export const OUTLETS: string[] = [...new Set(RSS_FEEDS.map((f) => f.outlet))];

const OUTLET_BY_FEED = new Map(RSS_FEEDS.map((f) => [f.name, f.outlet]));

/** The outlet a story's feed belongs to; a feed no longer listed counts as its own outlet. */
export function outletOf(sourceName: string): string {
  return OUTLET_BY_FEED.get(sourceName) ?? sourceName;
}
