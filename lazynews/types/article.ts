export interface Article {
  id: string;
  title: string;
  summary: string;
  imageUrl: string;
  topic: string;
  isBanger: boolean;
  /** ISO date, or '' when the feed gave none we could read. */
  publishedAt: string;
  sourceUrl: string;
  sourceName: string;
}
