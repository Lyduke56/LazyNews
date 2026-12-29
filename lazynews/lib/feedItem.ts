import { createHash } from 'node:crypto';

// ---------------------------------------------------------------------------
// Helpers that turn a raw RSS item into clean article fields
// ---------------------------------------------------------------------------

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', sbquo: '‚', bdquo: '„',
  ndash: '–', mdash: '—', hellip: '…', bull: '•', middot: '·',
  copy: '©', reg: '®', trade: '™', deg: '°', times: '×', euro: '€', pound: '£',
  eacute: 'é', egrave: 'è', aacute: 'á', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', uuml: 'ü',
};

/**
 * Decode HTML character references (&#8217; &#x2019; &rsquo; …) in one pass, so
 * "&amp;#8217;" becomes the literal text "&#8217;" rather than being decoded twice.
 * Unknown names and invalid code points are left as they are.
 */
export function decodeEntities(text: string): string {
  return text.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (match, ref: string) => {
    if (ref[0] === '#') {
      const code = ref[1] === 'x' || ref[1] === 'X' ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10);
      if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return match;
      return String.fromCodePoint(code);
    }
    return NAMED_ENTITIES[ref.toLowerCase()] ?? match;
  });
}

/** Plain text from an HTML fragment: tags removed, entities decoded, whitespace collapsed. */
export function stripHtml(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

/** Whole sentences up to about 320 characters; otherwise a cut at a word boundary. */
export function makeSummary(body: string): string {
  const sentences = (body.match(/[^.!?]+[.!?]+/g) || []).map((s) => s.trim());
  let summary = '';
  for (const s of sentences) {
    if ((summary + s).length > 320) break;
    summary += s + ' ';
  }
  if (summary.trim()) return summary.trim();
  if (body.length <= 320) return body.trim();
  // No sentence end in reach: cut at a word boundary, not mid-word.
  return body.slice(0, 300).replace(/\s+\S*$/, '').replace(/[\s,;:–—-]+$/, '') + '…';
}

type MediaNode = { $?: { url?: string; width?: string } };

/** The widest of a feed item's media:content images (the Guardian lists 140px and 460px). */
export function largestMedia(value: unknown): string {
  const nodes = (Array.isArray(value) ? value : value ? [value] : []) as MediaNode[];
  let best = '';
  let bestWidth = -1;
  for (const node of nodes) {
    const url = node?.$?.url;
    const width = Number(node?.$?.width) || 0;
    if (url && width > bestWidth) {
      best = url;
      bestWidth = width;
    }
  }
  return best;
}

/** BBC feeds link 240px-wide thumbnails; the same image is served at 976px. */
export function upgradeImageUrl(url: string): string {
  return url.replace(/(\/\/ichef\.bbci\.co\.uk\/ace\/standard\/)\d+\//, '$1976/');
}

/**
 * A feed item's date as ISO text, or '' when it has none or it cannot be read.
 * An undated story must not pass for a brand-new one, so it is not given the
 * current time; it sorts last instead. A date in the future (a feed that gets its
 * time zone wrong) is capped at `now`, so the story cannot stay pinned to the top.
 */
export function parsePublishedAt(raw: string | undefined, now = Date.now()): string {
  if (!raw) return '';
  const time = Date.parse(raw);
  if (Number.isNaN(time)) return '';
  return new Date(Math.min(time, now)).toISOString();
}

/**
 * An ID that stays the same across scrapes: a readable slug of the title plus a
 * hash of the story's link (or its title, when it has no link).
 */
export function articleId(title: string, sourceUrl: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 40)
    .replace(/-+$/, '');
  const hash = createHash('sha1').update(sourceUrl || title).digest('hex').slice(0, 10);
  return slug ? `${slug}-${hash}` : hash;
}
