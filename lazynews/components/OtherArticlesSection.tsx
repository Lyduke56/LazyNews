'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X } from 'lucide-react';
import OtherCard from '@/components/OtherCard';
import TopicPill from '@/components/TopicPill';
import { ContinuousPagination } from '@/components/ContinuousPagination';
import { slideVariants } from '@/lib/motion';
import type { Article } from '@/types/article';

export const ALL_TOPICS = 'All Topics';
const PER_PAGE = 9;
const PILLS_PER_ROW = 5;

interface OtherArticlesSectionProps {
  /** Both lists are already filtered by the reader's preferences. */
  bangers: Article[];
  others: Article[];
  /** The topics the reader has not hidden. */
  topics: string[];
  activeTopic: string;
  searchQuery: string;
  /** 1-based; clamped to the pages there are. */
  page: number;
  direction: number;
  onTopicChange: (topic: string) => void;
  onSearchChange: (query: string) => void;
  onPageChange: (page: number, direction: number) => void;
}

/** Smooth scrolling, unless the reader asked for less motion. */
const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

const matches = (article: Article, q: string) =>
  article.title.toLowerCase().includes(q) || article.summary.toLowerCase().includes(q) || article.sourceName.toLowerCase().includes(q);

export default function OtherArticlesSection({
  bangers,
  others,
  topics,
  activeTopic,
  searchQuery,
  page,
  direction,
  onTopicChange,
  onSearchChange,
  onPageChange,
}: OtherArticlesSectionProps) {
  const query = searchQuery.trim().toLowerCase();

  // A search covers every story, bangers first; otherwise the grid shows the
  // other articles of the chosen topic.
  const results = useMemo(() => {
    if (query) return [...bangers, ...others].filter((a) => matches(a, query));
    return activeTopic === ALL_TOPICS ? others : others.filter((a) => a.topic === activeTopic);
  }, [bangers, others, activeTopic, query]);

  const topicCounts = useMemo(() => {
    const counts: Record<string, number> = { [ALL_TOPICS]: others.length };
    for (const a of others) counts[a.topic] = (counts[a.topic] ?? 0) + 1;
    return counts;
  }, [others]);

  const filters = [ALL_TOPICS, ...topics];
  const pillRows = Array.from({ length: Math.ceil(filters.length / PILLS_PER_ROW) }, (_, i) =>
    filters.slice(i * PILLS_PER_ROW, (i + 1) * PILLS_PER_ROW),
  );

  const totalPages = Math.ceil(results.length / PER_PAGE);
  const currentPage = Math.min(Math.max(page, 1), Math.max(totalPages, 1));
  const visible = results.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const firstShown = (currentPage - 1) * PER_PAGE + 1;
  const lastShown = firstShown + visible.length - 1;

  const searchRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // "/" jumps to the search box, as on most news and search sites.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"], dialog[open]')) return;
      e.preventDefault();
      searchRef.current?.focus({ preventScroll: true });
      searchRef.current?.scrollIntoView({ block: 'center', behavior: scrollBehavior() });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const changePage = (p: number) => {
    onPageChange(p, p > currentPage ? 1 : -1);
    // Paging from the bottom leaves the reader below the new page; bring its first row into view.
    const grid = gridRef.current;
    if (grid && grid.getBoundingClientRect().top < 0) {
      grid.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
    }
  };

  return (
    <>
      {/* ── SECTION DIVIDER ───────────────────────────────────────────── */}
      <hr
        id="other-headlines"
        className="w-full max-w-[1200px] border-t-2 border-[#d2cac5] mt-8 mb-2 opacity-60 scroll-mt-[41px]"
      />

      <div className="w-full max-w-[1200px] px-4 xl:px-0 flex flex-col mb-4">
        <h2 className="font-body text-[36px] sm:text-[48px] text-[#32302f] tracking-[0.08em] leading-none">Other Articles</h2>
        <p className="font-body text-[16px] sm:text-[20px] text-[#847f7c] mt-2">
          Still worth your time, just less heavy than the headlines above.
        </p>
      </div>

      <div className="w-full flex flex-col border border-neutral-300 sm:rounded-2xl overflow-hidden shadow-sm bg-[#F2F2F2]">
        {/* Filtering header */}
        <div className="w-full flex flex-col items-center py-5 px-4 bg-[#f8f5f0] border-b border-neutral-300 shrink-0">
          <div className="w-full max-w-[1200px] flex flex-col gap-4">
            {/* Search (left) and pagination (right) */}
            <div className="flex flex-col sm:flex-row justify-between items-center px-2 gap-4">
              <div className="relative w-full sm:max-w-[720px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#847f7c]" aria-hidden />
                <input
                  ref={searchRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search all articles, headlines included…"
                  aria-label="Search all articles"
                  aria-keyshortcuts="/"
                  className="w-full pl-9 pr-9 py-2 rounded-full border border-neutral-300 bg-[#e9e0d4] font-display text-[14px] text-[#32302f] placeholder:text-[#847f7c] focus:outline-none focus:border-[#32302f] focus:ring-2 focus:ring-[#8b7355]/30 transition-all [&::-webkit-search-cancel-button]:hidden"
                />
                {!searchQuery && (
                  <kbd
                    aria-hidden
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex h-5 min-w-5 items-center justify-center rounded border border-neutral-300 bg-[#f8f5f0] px-1.5 font-display text-[11px] text-[#847f7c]"
                  >
                    /
                  </kbd>
                )}
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#847f7c] hover:text-[#32302f] transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="shrink-0 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar flex justify-center">
                <ContinuousPagination
                  id="pagination-top"
                  totalPages={totalPages}
                  currentPage={currentPage}
                  onPageChange={changePage}
                />
              </div>
            </div>

            {results.length > 0 && (
              <p role="status" className="px-2 font-display text-[14px] text-[#847f7c] text-center sm:text-left">
                Showing {firstShown === lastShown ? firstShown : `${firstShown}–${lastShown}`} of {results.length}{' '}
                {results.length === 1 ? 'story' : 'stories'}
                {query ? (
                  <>
                    {' '}matching &ldquo;{searchQuery.trim()}&rdquo;
                    {activeTopic !== ALL_TOPICS && ' across all topics'}
                  </>
                ) : (
                  activeTopic !== ALL_TOPICS && ` in ${activeTopic}`
                )}
                .
              </p>
            )}

            {/* Topic filters, five per row */}
            <div className="flex flex-col gap-2 sm:gap-3 items-center">
              {pillRows.map((row) => (
                <div key={row[0]} className="flex flex-wrap justify-center gap-2 sm:gap-3">
                  {row.map((topic) => (
                    <TopicPill
                      key={topic}
                      label={topic}
                      count={topicCounts[topic] ?? 0}
                      isActive={activeTopic === topic && !query}
                      onClick={() => onTopicChange(topic)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="w-full py-4 sm:py-8 relative">
          <div className="flex flex-col items-center gap-[40px] w-full px-2 sm:px-4">
            {/* Room for a full page (3 rows of 310px) so paging does not change the height */}
            <div ref={gridRef} className="w-full max-w-[1600px] min-h-[320px] lg:min-h-[954px] relative scroll-mt-[56px]">
              {results.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center rounded-xl border border-neutral-200 bg-[#F4EEE0] px-4 text-center">
                  <p className="font-display text-[18px] text-[#847f7c]">
                    {query ? `No results for "${searchQuery.trim()}".` : `No articles found for "${activeTopic}".`}
                  </p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout" custom={direction} initial={false}>
                  <motion.div
                    key={`${currentPage}-${activeTopic}`}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className="w-full lg:absolute lg:inset-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 auto-rows-[310px] gap-3"
                  >
                    {visible.map((article) => (
                      <OtherCard
                        key={article.id}
                        title={article.title}
                        summary={article.summary}
                        imageUrl={article.imageUrl}
                        sourceUrl={article.sourceUrl}
                        sourceName={article.sourceName}
                        publishedAt={article.publishedAt}
                        badge={article.isBanger ? 'Banger' : undefined}
                      />
                    ))}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* A second pager after the last row, so long pages need no scrolling back up */}
            {totalPages > 1 && (
              <ContinuousPagination
                id="pagination-bottom"
                totalPages={totalPages}
                currentPage={currentPage}
                onPageChange={changePage}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
