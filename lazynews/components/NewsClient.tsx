"use client";

import React, { useCallback, useMemo, useState, useTransition } from 'react';
import { MotionConfig } from 'motion/react';
import BangerSection from '@/components/BangerSection';
import OtherArticlesSection, { ALL_TOPICS } from '@/components/OtherArticlesSection';
import PreferencesDialog from '@/components/PreferencesDialog';
import { outletOf } from '@/lib/feeds';
import { TOPICS } from '@/lib/topics';
import { usePreferences } from '@/lib/usePreferences';
import { useQueryParams } from '@/lib/useQueryParams';
import type { Article } from '@/types/article';

interface NewsClientProps {
  initialBangers: Article[];
  initialOthers: Article[];
  fetchedAt: string;
}

export default function NewsClient({
  initialBangers,
  initialOthers,
  fetchedAt: initialFetchedAt,
}: NewsClientProps) {
  // ── Article state ──────────────────────────────────────────────────────
  const [bangerArticles, setBangerArticles] = useState<Article[]>(initialBangers);
  const [otherArticles, setOtherArticles] = useState<Article[]>(initialOthers);
  const [fetchedAt, setFetchedAt] = useState(initialFetchedAt);
  const [isRefreshing, startRefresh] = useTransition();
  const [refreshMessage, setRefreshMessage] = useState('');

  // ── Reader preferences (hidden outlets and topics) ─────────────────────
  const prefs = usePreferences();
  const [customizing, setCustomizing] = useState(false);
  const { visibleBangers, visibleOthers, visibleTopics } = useMemo(() => {
    const hiddenOutlets = new Set(prefs.hiddenOutlets);
    const hiddenTopics = new Set(prefs.hiddenTopics);
    const shown = (a: Article) => !hiddenOutlets.has(outletOf(a.sourceName)) && !hiddenTopics.has(a.topic);
    return {
      visibleBangers: bangerArticles.filter(shown),
      visibleOthers: otherArticles.filter(shown),
      visibleTopics: TOPICS.filter((t) => !hiddenTopics.has(t)),
    };
  }, [bangerArticles, otherArticles, prefs]);

  // ── Topic, search and page live in the URL (?topic=&q=&page=) ──────────
  const [params, setParams] = useQueryParams();
  const topicParam = params.get('topic') ?? '';
  const activeTopic = visibleTopics.includes(topicParam) ? topicParam : ALL_TOPICS;
  const searchQuery = params.get('q') ?? '';
  const page = Math.max(1, parseInt(params.get('page') ?? '1', 10) || 1);
  const [pageDirection, setPageDirection] = useState(0);

  const handleTopicChange = (topic: string) => {
    setPageDirection(0);
    setParams({ topic: topic === ALL_TOPICS ? null : topic, q: null, page: null }, { push: true });
  };
  // Typing replaces the history entry instead of adding one per keystroke.
  const handleSearchChange = (query: string) => {
    setPageDirection(0);
    setParams({ q: query, topic: query ? null : params.get('topic'), page: null });
  };
  const handlePageChange = (next: number, direction: number) => {
    setPageDirection(direction);
    setParams({ page: next > 1 ? String(next) : null }, { push: true });
  };

  // ── Refresh: read the shared cache again ───────────────────────────────
  // Visitors cannot force a scrape (see app/api/articles/route.ts); the cache is
  // refreshed hourly and whenever it goes stale, so this picks up newer stories.
  const handleRefresh = useCallback(() => {
    setRefreshMessage('');
    startRefresh(async () => {
      try {
        const res = await fetch('/api/articles', { cache: 'no-store' });
        if (!res.ok) throw new Error(`API returned ${res.status}`);
        const data = await res.json();
        const articles: Article[] = data.articles ?? [];

        if (data.fetchedAt === fetchedAt) {
          setRefreshMessage(
            data.source === 'stale'
              ? 'Could not fetch new articles. Showing the last available news.'
              : 'Already up to date. New stories arrive about every hour.',
          );
          return;
        }

        setBangerArticles(articles.filter((a) => a.isBanger));
        setOtherArticles(articles.filter((a) => !a.isBanger));
        setFetchedAt(data.fetchedAt ?? new Date().toISOString());
        setParams({ page: null });
        if (data.source === 'stale') setRefreshMessage('Could not fetch new articles. Showing the last available news.');
      } catch (err) {
        console.error('[NewsClient] refresh error:', err);
        setRefreshMessage('Refresh failed. Please try again later.');
      }
    });
  }, [fetchedAt, setParams]);

  return (
    // Animations follow the reader's "reduce motion" setting.
    <MotionConfig reducedMotion="user">
      <main className="flex flex-col items-center pb-12 pt-2">
        <div className="max-w-[1600px] w-full flex flex-col items-center gap-[12px]">
          <BangerSection
            // New articles start the carousel over.
            key={fetchedAt}
            bangers={visibleBangers}
            totalBangers={bangerArticles.length}
            fetchedAt={fetchedAt}
            isRefreshing={isRefreshing}
            refreshMessage={refreshMessage}
            hiddenCount={prefs.hiddenOutlets.length + prefs.hiddenTopics.length}
            onRefresh={handleRefresh}
            onCustomize={() => setCustomizing(true)}
          />

          <OtherArticlesSection
            bangers={visibleBangers}
            others={visibleOthers}
            topics={visibleTopics}
            activeTopic={activeTopic}
            searchQuery={searchQuery}
            page={page}
            direction={pageDirection}
            onTopicChange={handleTopicChange}
            onSearchChange={handleSearchChange}
            onPageChange={handlePageChange}
          />
        </div>
      </main>

      <PreferencesDialog open={customizing} onClose={() => setCustomizing(false)} />
    </MotionConfig>
  );
}
