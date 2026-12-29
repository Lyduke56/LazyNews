'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { ChevronLeft, ChevronRight, RefreshCw, SlidersHorizontal } from 'lucide-react';
import HeroCard from '@/components/HeroCard';
import BangerCarouselCard from '@/components/BangerCarouselCard';
import { HeroCardSkeleton, BangerCarouselCardSkeleton } from '@/components/Skeletons';
import { formatRelativeTime } from '@/lib/formatDate';
import { useNow } from '@/lib/useNow';
import { slideVariants } from '@/lib/motion';
import type { Article } from '@/types/article';

const CARDS_PER_PAGE = 3;

interface BangerSectionProps {
  /** The bangers left after the reader's preferences. */
  bangers: Article[];
  /** Bangers before preferences, to tell "none fetched" from "all hidden". */
  totalBangers: number;
  fetchedAt: string;
  isRefreshing: boolean;
  refreshMessage: string;
  hiddenCount: number;
  onRefresh: () => void;
  onCustomize: () => void;
}

const PILL_BUTTON =
  'flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-300 bg-[#e9e0d4] hover:bg-[#F6E0B5] transition-colors font-display text-[13px] text-[#32302f] disabled:opacity-50 disabled:cursor-not-allowed';

export default function BangerSection({
  bangers,
  totalBangers,
  fetchedAt,
  isRefreshing,
  refreshMessage,
  hiddenCount,
  onRefresh,
  onCustomize,
}: BangerSectionProps) {
  const [activeId, setActiveId] = useState<string>(bangers[0]?.id ?? '');
  const [[page, direction], setPage] = useState<[number, number]>([0, 0]);
  // Relative time is shown only after hydration and is updated every minute.
  const now = useNow();

  // The featured story may have been hidden by a preference; then the first one is featured.
  const activeArticle = bangers.find((a) => a.id === activeId) ?? bangers[0];
  const carouselArticles = bangers.filter((a) => a.id !== activeArticle?.id);
  const totalPages = Math.ceil(carouselArticles.length / CARDS_PER_PAGE);
  const currentPage = Math.min(page, Math.max(totalPages - 1, 0));
  const visibleCarouselArticles = carouselArticles.slice(
    currentPage * CARDS_PER_PAGE,
    (currentPage + 1) * CARDS_PER_PAGE,
  );

  const handlePrevPage = () => setPage([currentPage > 0 ? currentPage - 1 : totalPages - 1, -1]);
  const handleNextPage = () => setPage([currentPage < totalPages - 1 ? currentPage + 1 : 0, 1]);

  return (
    <>
      <div className="w-full max-w-[1200px] px-4 xl:px-0 flex flex-col mb-1">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-body text-[36px] sm:text-[48px] text-[#32302f] tracking-[0.08em]">Banger Headlines</h1>
            <p className="font-body text-[16px] sm:text-[20px] text-[#847f7c]">
              Curated bangers based on my chosen news preferences, we ballin&apos;.
            </p>
          </div>
          {/* Last updated, Customize and Refresh */}
          <div className="flex flex-wrap items-center gap-3 pb-2 shrink-0">
            {fetchedAt && now !== null && (
              <time dateTime={fetchedAt} className="font-display text-[13px] text-[#847f7c]">
                Updated {formatRelativeTime(fetchedAt, now)}
              </time>
            )}
            <button type="button" onClick={onCustomize} className={PILL_BUTTON}>
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden />
              Customize
              {hiddenCount > 0 && (
                <span className="rounded-full bg-[#32302f] px-1.5 text-[11px] leading-[18px] text-white tabular-nums">
                  {hiddenCount}
                  <span className="sr-only"> hidden</span>
                </span>
              )}
            </button>
            <button type="button" onClick={onRefresh} disabled={isRefreshing} className={PILL_BUTTON}>
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden />
              {isRefreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>
        {refreshMessage && <p role="status" className="font-display text-sm text-[#6b4d31] mt-2">{refreshMessage}</p>}
      </div>

      {isRefreshing ? (
        <div className="w-full max-w-[1200px] px-4 xl:px-0">
          <HeroCardSkeleton />
          <div className="flex items-center gap-[20px] mt-4 mb-4 overflow-hidden">
            <div className="w-14 h-14 rounded-full bg-[#e5e5e5] shrink-0 animate-pulse hidden sm:flex" />
            <div className="w-full lg:w-[1200px] h-[200px] flex gap-[12px] overflow-hidden">
              <BangerCarouselCardSkeleton />
              <BangerCarouselCardSkeleton />
              <BangerCarouselCardSkeleton />
            </div>
            <div className="w-14 h-14 rounded-full bg-[#e5e5e5] shrink-0 animate-pulse hidden sm:flex" />
          </div>
        </div>
      ) : !activeArticle ? (
        <div className="w-full max-w-[1200px] px-4 xl:px-0">
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-neutral-300 bg-[#F4EEE0] px-6 py-16 text-center shadow-sm">
            {totalBangers > 0 ? (
              <>
                <p className="font-body text-[22px] sm:text-[26px] text-[#32302f]">Every headline is hidden.</p>
                <p className="font-display text-[15px] text-[#847f7c]">
                  Your preferences hide all of today&apos;s bangers.
                </p>
                <button type="button" onClick={onCustomize} className={`mt-2 ${PILL_BUTTON} px-4 py-2 text-[14px]`}>
                  <SlidersHorizontal className="w-4 h-4" aria-hidden />
                  Change preferences
                </button>
              </>
            ) : (
              <>
                <p className="font-body text-[22px] sm:text-[26px] text-[#32302f]">No headlines right now.</p>
                <p className="font-display text-[15px] text-[#847f7c]">
                  The news feeds could not be loaded. Try refreshing in a minute.
                </p>
                <button type="button" onClick={onRefresh} className={`mt-2 ${PILL_BUTTON} px-4 py-2 text-[14px]`}>
                  <RefreshCw className="w-4 h-4" aria-hidden />
                  Try again
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <LayoutGroup>
          <AnimatePresence mode="popLayout">
            <motion.div
              key={activeArticle.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full px-4 xl:px-0"
            >
              <HeroCard
                id={activeArticle.id}
                title={activeArticle.title}
                summary={activeArticle.summary}
                imageUrl={activeArticle.imageUrl}
                sourceUrl={activeArticle.sourceUrl}
                sourceName={activeArticle.sourceName}
                publishedAt={activeArticle.publishedAt}
                topic={activeArticle.topic}
              />
            </motion.div>
          </AnimatePresence>

          <div className="w-full max-w-[1200px] flex items-center gap-[10px] sm:gap-[20px] mt-4 mb-4 px-4 xl:px-0">
            <CarouselArrow direction="previous" onClick={handlePrevPage} disabled={totalPages <= 1} />

            <div className="flex-1 min-w-0 h-[228px] sm:h-[200px] relative overflow-hidden">
              <AnimatePresence mode="popLayout" custom={direction} initial={false}>
                <motion.div
                  key={currentPage}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="flex gap-[12px] w-full absolute inset-0 overflow-x-auto sm:overflow-hidden snap-x snap-mandatory custom-scrollbar pb-2 sm:pb-0"
                >
                  {visibleCarouselArticles.map((article) => (
                    <div key={article.id} className="snap-center shrink-0 w-full sm:w-[calc((100%-24px)/3)] h-full">
                      <BangerCarouselCard
                        id={article.id}
                        title={article.title}
                        imageUrl={article.imageUrl}
                        sourceName={article.sourceName}
                        publishedAt={article.publishedAt}
                        onClick={() => setActiveId(article.id)}
                      />
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            <CarouselArrow direction="next" onClick={handleNextPage} disabled={totalPages <= 1} />
          </div>
        </LayoutGroup>
      )}
    </>
  );
}

function CarouselArrow({ direction, onClick, disabled }: { direction: 'previous' | 'next'; onClick: () => void; disabled: boolean }) {
  const Icon = direction === 'previous' ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-[#e5e5e5] hover:bg-[#d2cac5] transition-colors flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#e5e5e5]"
      aria-label={`${direction === 'previous' ? 'Previous' : 'Next'} banger articles`}
    >
      <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-[#000000]" strokeWidth={3} />
    </button>
  );
}
