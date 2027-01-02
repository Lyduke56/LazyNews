import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// The site is one page; its filters (?topic=, ?q=) are views of it, not pages to index.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, lastModified: new Date(), changeFrequency: 'hourly', priority: 1 }];
}
