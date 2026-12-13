'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Coffee } from 'lucide-react';
import ArticleImage from '@/components/ArticleImage';
import { formatAbsoluteTime } from '@/lib/formatDate';

interface HeroCardProps {
  id?: string;
  title?: string;
  summary?: string;
  imageUrl?: string;
  sourceUrl?: string;
  sourceName?: string;
  publishedAt?: string;
  topic?: string;
}

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#32302f]';

export function HeroCardImage({
  imageUrl,
  layoutId,
  sourceUrl,
  sourceName,
  title,
  topic,
}: {
  imageUrl?: string;
  layoutId?: string;
  sourceUrl?: string;
  sourceName?: string;
  title?: string;
  topic?: string;
}) {
  // On large screens the image fills its grid row, so it matches the summary's height.
  const frame = `relative block w-full h-[240px] sm:h-[340px] lg:h-full rounded-lg ${FOCUS_RING}`;

  const content = (
    <motion.div
      layoutId={layoutId ? `${layoutId}-image` : undefined}
      className="relative w-full h-full overflow-hidden rounded-lg border border-neutral-300 bg-[#1c1a19] shadow-inner"
    >
      <ArticleImage
        src={imageUrl}
        alt={title || 'Article image'}
        sizes="(max-width: 1024px) 100vw, 800px"
        sourceName={sourceName}
        eager
        className="duration-700"
      />
      {topic && (
        <span className="absolute left-3 top-3 z-10 rounded-full border border-white/60 bg-[#F4EEE0]/90 px-3 py-1 font-display text-[12px] font-bold text-[#32302f] shadow-sm backdrop-blur-sm">
          {topic}
        </span>
      )}
    </motion.div>
  );

  if (sourceUrl) {
    return (
      <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className={frame}>
        {content}
      </a>
    );
  }
  return <div className={frame}>{content}</div>;
}

export function HeroCardArticleSummary({
  summary,
  sourceUrl,
}: {
  summary?: string;
  sourceUrl?: string;
}) {
  return (
    <div className="relative flex flex-col min-h-0 lg:h-full overflow-hidden rounded-lg border border-white/50 bg-white/60 p-4 sm:p-5 shadow-sm backdrop-blur-md transition-colors duration-300 hover:bg-white/75">
      <div className="absolute inset-0 bg-gradient-to-br from-[#f6e0b5]/25 to-transparent pointer-events-none" />

      <div className="relative z-10 mb-3 flex shrink-0 items-center gap-2">
        <Coffee className="w-5 h-5 sm:w-6 sm:h-6 text-[#8b7355]" strokeWidth={2} aria-hidden />
        <span className="font-display text-[18px] sm:text-[20px] font-bold text-[#32302f]">Article Summary</span>
      </div>

      <div className="relative z-10 min-h-0 flex-1 overflow-y-auto custom-scrollbar pr-2">
        <p className="font-display text-[15px] sm:text-[16px] lg:text-[clamp(16px,1.4vw,18px)] leading-[1.75] text-[#4a4745]">
          {summary || 'No summary available.'}
        </p>
      </div>

      {sourceUrl && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`group/link relative z-10 mt-4 flex shrink-0 items-center justify-between border-t border-[#d2cac5]/80 pt-3 font-display text-[14px] font-bold text-[#8b7355] transition-colors hover:text-[#32302f] rounded-sm ${FOCUS_RING}`}
        >
          Read the full story
          <ArrowUpRight
            className="w-4 h-4 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
            aria-hidden
          />
        </a>
      )}
    </div>
  );
}

export function HeroCardTitle({
  title,
  layoutId,
  sourceName,
  publishedAt,
  sourceUrl,
}: {
  title?: string;
  layoutId?: string;
  sourceName?: string;
  publishedAt?: string;
  sourceUrl?: string;
}) {
  return (
    <motion.div layoutId={layoutId ? `${layoutId}-title` : undefined} className="px-1 sm:px-2 pb-1">
      {(sourceName || publishedAt) && (
        <div className="mb-1.5 flex flex-wrap items-center gap-2 font-display text-[13px] sm:text-[14px]">
          {sourceName && <span className="font-bold uppercase tracking-[0.12em] text-[#8b7355]">{sourceName}</span>}
          {sourceName && publishedAt && <span className="text-[#c4b8ae]" aria-hidden>·</span>}
          {publishedAt && (
            <time dateTime={publishedAt} className="text-[#847f7c]">
              {formatAbsoluteTime(publishedAt)}
            </time>
          )}
        </div>
      )}
      {/* Room for two lines on large screens keeps the card's height steady between stories. */}
      <h2 className="font-body text-[24px] sm:text-[28px] lg:text-[34px] font-semibold leading-[1.25] text-[#32302f] line-clamp-3 lg:line-clamp-2 lg:min-h-[2.5em]">
        {sourceUrl ? (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`decoration-[#8b7355]/60 decoration-2 underline-offset-[6px] hover:underline rounded-sm ${FOCUS_RING}`}
          >
            {title || 'Headline Unavailable'}
          </a>
        ) : (
          title || 'Headline Unavailable'
        )}
      </h2>
    </motion.div>
  );
}

export default function HeroCard(props: HeroCardProps) {
  return (
    <motion.article
      layoutId={props.id}
      className="relative mx-auto w-full max-w-[1200px] overflow-hidden rounded-xl border border-neutral-300 bg-[#F4EEE0] p-3 sm:p-4 shadow-sm transition-shadow duration-300 hover:shadow-md group"
    >
      {/* Paper texture and warm gradient */}
      <div
        className="absolute inset-0 z-0 opacity-[0.35]"
        style={{ backgroundImage: 'url(/card-bg.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-tr from-[#F4EEE0]/80 via-transparent to-[#f6e0b5]/20 pointer-events-none" />

      <div className="relative z-10 flex flex-col gap-3 sm:gap-4">
        {/* Image and summary share one row height */}
        <div className="grid grid-cols-1 gap-3 lg:h-[420px] lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-4">
          <HeroCardImage
            imageUrl={props.imageUrl}
            layoutId={props.id}
            sourceUrl={props.sourceUrl}
            sourceName={props.sourceName}
            title={props.title}
            topic={props.topic}
          />
          <HeroCardArticleSummary summary={props.summary} sourceUrl={props.sourceUrl} />
        </div>

        {/* Title spans the full width under both */}
        <HeroCardTitle
          title={props.title}
          layoutId={props.id}
          sourceName={props.sourceName}
          publishedAt={props.publishedAt}
          sourceUrl={props.sourceUrl}
        />
      </div>
    </motion.article>
  );
}
