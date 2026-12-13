import Parser from 'rss-parser';
import { Article } from '@/types/article';
import { byNewest, numbersToIds, pickCandidates, selectRankedIds, sortFeaturedFirst } from './ranking';
import { classifyTopic } from './topics';
import { articleId, largestMedia, makeSummary, stripHtml, upgradeImageUrl } from './feedItem';

// ---------------------------------------------------------------------------
// RSS Feed Sources
// ---------------------------------------------------------------------------
const RSS_FEEDS: { url: string; name: string; defaultTopic: string }[] = [
  // ── Global ──────────────────────────────────────────────────────────────
  { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', name: 'BBC News', defaultTopic: 'World' },
  { url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', name: 'BBC Technology', defaultTopic: 'Technology' },
  { url: 'https://feeds.bbci.co.uk/news/business/rss.xml', name: 'BBC Business', defaultTopic: 'Business' },
  { url: 'https://feeds.bbci.co.uk/sport/rss.xml', name: 'BBC Sport', defaultTopic: 'Sports' },
  { url: 'https://feeds.bbci.co.uk/news/health/rss.xml', name: 'BBC Health', defaultTopic: 'Health' },
  { url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', name: 'BBC Science', defaultTopic: 'Science' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', name: 'NY Times World', defaultTopic: 'World' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml', name: 'NY Times Technology', defaultTopic: 'Technology' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml', name: 'NY Times Business', defaultTopic: 'Business' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/Health.xml', name: 'NY Times Health', defaultTopic: 'Health' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/Science.xml', name: 'NY Times Science', defaultTopic: 'Science' },
  { url: 'https://feeds.theguardian.com/theguardian/world/rss', name: 'The Guardian World', defaultTopic: 'World' },
  { url: 'https://feeds.theguardian.com/theguardian/technology/rss', name: 'The Guardian Tech', defaultTopic: 'Technology' },
  { url: 'https://feeds.theguardian.com/theguardian/business/rss', name: 'The Guardian Business', defaultTopic: 'Business' },
  { url: 'https://feeds.theguardian.com/theguardian/sport/rss', name: 'The Guardian Sport', defaultTopic: 'Sports' },
  { url: 'https://feeds.theguardian.com/theguardian/science/rss', name: 'The Guardian Science', defaultTopic: 'Science' },
  { url: 'https://feeds.theguardian.com/theguardian/politics/rss', name: 'The Guardian Politics', defaultTopic: 'Politics' },
  // ── Philippines ─────────────────────────────────────────────────────────
  { url: 'https://www.rappler.com/feed/', name: 'Rappler', defaultTopic: 'World' },
  { url: 'https://newsinfo.inquirer.net/feed', name: 'Inquirer News', defaultTopic: 'World' },
  { url: 'https://technology.inquirer.net/feed', name: 'Inquirer Tech', defaultTopic: 'Technology' },
  { url: 'https://business.inquirer.net/feed', name: 'Inquirer Business', defaultTopic: 'Business' },
  { url: 'https://sports.inquirer.net/feed', name: 'Inquirer Sports', defaultTopic: 'Sports' },
  { url: 'https://entertainment.inquirer.net/feed', name: 'Inquirer Entertainment', defaultTopic: 'Entertainment' },
  { url: 'https://www.philstar.com/rss/headlines', name: 'Philstar Headlines', defaultTopic: 'World' },
  { url: 'https://www.philstar.com/rss/business', name: 'Philstar Business', defaultTopic: 'Business' },
  { url: 'https://www.philstar.com/rss/sports', name: 'Philstar Sports', defaultTopic: 'Sports' },
  { url: 'https://data.gmanetwork.com/gno/rss/news/feed.xml', name: 'GMA News', defaultTopic: 'World' },
  { url: 'https://data.gmanetwork.com/gno/rss/scitech/feed.xml', name: 'GMA SciTech', defaultTopic: 'Technology' },
  { url: 'https://data.gmanetwork.com/gno/rss/sports/feed.xml', name: 'GMA Sports', defaultTopic: 'Sports' },
];

// Max articles per topic in the "Other" section
const MAX_PER_TOPIC = 25;
// Total banger headlines
const BANGER_COUNT = 10;
// Stories Gemini chooses the bangers from, and how recent they must be
const CANDIDATE_COUNT = 30;
const CANDIDATE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// LLM Ranking via Gemini API
// ---------------------------------------------------------------------------

/**
 * Ask Gemini to rank articles by how "hard-hitting" / impactful they are and
 * return the IDs of the top BANGER_COUNT. The model answers with list numbers,
 * not IDs: they are a few tokens each and cannot be misspelled. If Gemini is
 * unavailable, the first candidates are used; pickCandidates orders them so
 * those are the newest stories from different feeds.
 */
async function rankBangersByLLM(
  articles: { id: string; title: string; summary: string }[]
): Promise<string[]> {
  const ids = articles.map((a) => a.id);
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('[scraper] No GEMINI_API_KEY — falling back to the first', BANGER_COUNT, 'candidates');
    return selectRankedIds(ids, null, BANGER_COUNT);
  }

  const numbered = articles
    .map((a, i) => `${i + 1}. ${a.title}\n   ${a.summary.slice(0, 160)}`)
    .join('\n');

  const prompt = `You are a senior news editor. Rank the following articles by how hard-hitting, globally significant, and impactful the information is for a general audience. Consider: breaking news value, geopolitical importance, societal impact, and urgency. If several articles cover the same event, pick only the best one.

Return a JSON array of exactly ${BANGER_COUNT} different article numbers from the list, ordered from most to least impactful, for example [7, 2, 15, ...].

Articles:
${numbered}`;

  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        signal: AbortSignal.timeout(15_000),
        // The key goes in a header, not the URL, so it stays out of logs and error traces.
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 200,
            // Thinking tokens count against maxOutputTokens and would crowd out the answer.
            thinkingConfig: { thinkingBudget: 0 },
            responseMimeType: 'application/json',
            responseSchema: { type: 'ARRAY', items: { type: 'INTEGER' } },
          },
        }),
      }
    );

    if (!res.ok) throw new Error(`Gemini API ${res.status}: ${(await res.text()).slice(0, 300)}`);

    const data = await res.json();
    const candidate = data?.candidates?.[0];
    const raw: string = (candidate?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('');

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error(`Unparseable reply (finishReason ${candidate?.finishReason}): ${raw.slice(0, 200)}`);
    }

    const ranked = numbersToIds(ids, parsed);
    if (ranked.length === 0) throw new Error(`Reply had no valid article numbers: ${raw.slice(0, 200)}`);
    return selectRankedIds(ids, ranked, BANGER_COUNT);
  } catch (err) {
    console.warn('[scraper] LLM ranking failed, falling back to the first', BANGER_COUNT, 'candidates:', err);
    return selectRankedIds(ids, null, BANGER_COUNT);
  }
}

// ---------------------------------------------------------------------------
// Single feed parser (used in parallel)
// ---------------------------------------------------------------------------

type RawArticle = Omit<Article, 'isBanger'>;

async function parseFeed(
  parser: Parser,
  feed: { url: string; name: string; defaultTopic: string }
): Promise<RawArticle[]> {
  try {
    const result = await parser.parseURL(feed.url);
    const articles: RawArticle[] = [];

    for (const item of result.items.slice(0, 10)) {
      if (!item.title) continue;

      const rawItem = item as unknown as Record<
        string,
        string & { $?: { url?: string }; url?: string }
      >;

      const rawBody =
        rawItem['content:encoded'] ||
        item.content ||
        item.contentSnippet ||
        item.summary ||
        '';
      const body = stripHtml(rawBody);

      let imageUrl =
        largestMedia(rawItem['mediaContent']) ||
        rawItem['mediaThumbnail']?.$?.url ||
        rawItem['enclosure']?.url ||
        '';

      if (!imageUrl && rawBody) {
        const match = rawBody.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (match) imageUrl = match[1];
      }
      imageUrl = upgradeImageUrl(imageUrl);

      const title = stripHtml(item.title || '');
      const sourceUrl = item.link || '';
      const publishedAt = item.isoDate || item.pubDate || new Date().toISOString();
      const snippet = stripHtml(item.contentSnippet || item.summary || '');
      const topic = classifyTopic(title, snippet, feed.defaultTopic);
      const summary = makeSummary(body || snippet);

      articles.push({
        id: articleId(title, sourceUrl),
        title,
        summary,
        body: body || summary,
        imageUrl,
        topic,
        publishedAt,
        sourceUrl,
        sourceName: feed.name,
      });
    }

    return articles;
  } catch (err) {
    console.warn(`[scraper] Failed to fetch ${feed.url}:`, err);
    return [];
  }
}

// ---------------------------------------------------------------------------
// Main scraper
// ---------------------------------------------------------------------------

export async function scrapeArticles(): Promise<Article[]> {
  const parser = new Parser({
    timeout: 10_000,
    customFields: {
      item: [
        ['media:content', 'mediaContent', { keepArray: true }],
        ['media:thumbnail', 'mediaThumbnail', { keepArray: false }],
        ['enclosure', 'enclosure', { keepArray: false }],
      ],
    },
  });

  // ── Fetch all feeds in parallel ──────────────────────────────────────────
  const feedResults = await Promise.allSettled(
    RSS_FEEDS.map((feed) => parseFeed(parser, feed))
  );

  // A story listed by two feeds (same link, or same headline) is kept once.
  const seen = new Set<string>();
  const rawArticles: RawArticle[] = [];

  for (const result of feedResults) {
    if (result.status !== 'fulfilled') continue;
    for (const article of result.value) {
      const titleKey = article.title.toLowerCase().slice(0, 60);
      if (seen.has(titleKey) || seen.has(article.id)) continue;
      seen.add(titleKey);
      seen.add(article.id);
      rawArticles.push(article);
    }
  }

  if (rawArticles.length === 0) return [];

  // Newest first: this is the order of the "Other" grid, and the per-topic cap
  // below keeps each topic's newest stories.
  rawArticles.sort(byNewest);

  // ── LLM ranking for bangers ────────────────────────────────────────────
  // Candidates are spread across feeds so no outlet crowds out the rest.
  const candidates = pickCandidates(rawArticles, CANDIDATE_COUNT, CANDIDATE_MAX_AGE_MS, BANGER_COUNT);
  const rankedIds = await rankBangersByLLM(
    candidates.map((a) => ({ id: a.id, title: a.title, summary: a.summary }))
  );
  const bangerIds = new Set(rankedIds);

  // ── Cap other articles per topic at MAX_PER_TOPIC ──────────────────────
  const topicCounts: Record<string, number> = {};
  const finalArticles: Article[] = [];

  for (const article of rawArticles) {
    const isBanger = bangerIds.has(article.id);

    if (isBanger) {
      finalArticles.push({ ...article, isBanger: true });
      continue;
    }

    // Non-banger: enforce per-topic cap
    topicCounts[article.topic] = (topicCounts[article.topic] ?? 0) + 1;
    if (topicCounts[article.topic] > MAX_PER_TOPIC) continue;

    finalArticles.push({ ...article, isBanger: false });
  }

  // Bangers first, in Gemini's order; the rest stay newest first
  return sortFeaturedFirst(finalArticles, rankedIds);
}
