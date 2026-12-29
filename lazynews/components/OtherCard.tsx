'use client';

import React from 'react';
import { Coffee } from 'lucide-react';
import ArticleImage from '@/components/ArticleImage';
import { formatAbsoluteTime } from '@/lib/formatDate';

interface OtherCardProps {
  title?: string;
  summary?: string;
  imageUrl?: string;
  sourceUrl?: string;
  sourceName?: string;
  publishedAt?: string;
  /** A short label over the image, e.g. "Banger" for a headline found by search. */
  badge?: string;
}

export function OtherCardImage({
  imageUrl,
  sourceName,
  title,
  badge,
}: {
  imageUrl?: string;
  sourceName?: string;
  title?: string;
  badge?: string;
}) {
  return (
    <div className="w-[55%] sm:w-[45%] md:w-[55%] shrink-0">
      <div className="w-full aspect-[4/3] overflow-hidden rounded-md border border-neutral-300 bg-[#1c1a19] flex items-center justify-center relative shadow-inner">
        <ArticleImage
          src={imageUrl}
          alt={title || 'Article image'}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          sourceName={sourceName}
          compact
        />
        {badge && (
          <span className="absolute left-1.5 top-1.5 z-10 rounded-full border border-white/60 bg-[#F6E0B5]/95 px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wide text-[#32302f] shadow-sm">
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}

export function OtherCardArticleSummary({ summary }: { summary?: string }) {
  return (
    // Raised above the card's link so the summary can be scrolled and its text selected.
    <div className="flex-1 min-w-0 relative z-20 h-full">
      <div className="absolute inset-0 bg-white/60 backdrop-blur-sm rounded-md p-2 sm:p-[12px] border border-white/40 flex flex-col custom-scrollbar overflow-y-auto shadow-sm transition-colors duration-300 group-hover:bg-white/80">
        <div className="absolute inset-0 bg-gradient-to-br from-[#f6e0b5]/20 to-transparent pointer-events-none" />

        <div className="flex items-center gap-[6px] mb-2 shrink-0 relative z-10">
          <Coffee className="w-[18px] h-[18px] text-[#8b7355] shrink-0" strokeWidth={2} aria-hidden />
          <span className="font-display text-[13px] sm:text-[14px] font-bold text-[#32302f] leading-none">
            Article Summary
          </span>
        </div>
        <p className="font-display text-[11px] sm:text-[12px] text-[#4a4745] leading-[16px] sm:leading-[18px] relative z-10">
          {summary || 'No summary available.'}
        </p>
      </div>
    </div>
  );
}

export function OtherCardTitle({
  title,
  sourceName,
  publishedAt,
  sourceUrl,
}: {
  title?: string;
  sourceName?: string;
  publishedAt?: string;
  sourceUrl?: string;
}) {
  const headline = title || 'Headline Unavailable';

  return (
    // Not positioned, so the link's ::after overlay stretches over the whole card.
    <div className="w-full min-h-[42px] h-auto rounded-md px-2 sm:px-4 py-1 flex flex-col justify-center shrink-0">
      <h3 className="font-body text-[16px] sm:text-[18px] lg:text-[20px] text-[#32302f] line-clamp-2 w-full leading-snug group-hover:text-black transition-colors">
        {sourceUrl ? (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="decoration-[#8b7355]/60 decoration-2 underline-offset-4 group-hover:underline focus-visible:outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
          >
            {headline}
          </a>
        ) : (
          headline
        )}
      </h3>
      {(sourceName || publishedAt) && (
        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
          {sourceName && <span className="font-display text-[11px] font-bold text-[#8b7355]">{sourceName}</span>}
          {sourceName && publishedAt && <span className="text-[#d2cac5] text-[11px]" aria-hidden>·</span>}
          {publishedAt && (
            <time dateTime={publishedAt} className="font-display text-[11px] text-[#847f7c]">
              {formatAbsoluteTime(publishedAt)}
            </time>
          )}
        </div>
      )}
    </div>
  );
}

export default function OtherCard(props: OtherCardProps) {
  return (
    <article className="relative w-full h-full min-h-[250px] sm:min-h-[310px] border border-neutral-300 shadow-sm rounded-xl overflow-hidden p-3 sm:p-[16px] bg-[#F4EEE0] flex flex-col group hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-[#32302f]">
      {/* Background Image layer with subtle overlay */}
      <div
        className="absolute inset-0 z-0 opacity-[0.35] group-hover:opacity-50 transition-opacity duration-300"
        style={{
          backgroundImage: 'url(/card-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-tr from-[#F4EEE0]/90 to-transparent pointer-events-none" />

      {/* Content wrapper. Not positioned, so the title link covers the whole card;
          isolate keeps its layers above the background. */}
      <div className="isolate z-10 flex flex-col gap-2 sm:gap-[8px] w-full h-full flex-1">
        {/* Top Row: Image + Summary */}
        <div className="flex flex-row gap-2 sm:gap-[8px] items-stretch h-[120px] sm:h-auto">
          <OtherCardImage imageUrl={props.imageUrl} sourceName={props.sourceName} title={props.title} badge={props.badge} />
          <OtherCardArticleSummary summary={props.summary} />
        </div>

        {/* Bottom Row: Title + source badge */}
        <OtherCardTitle
          title={props.title}
          sourceName={props.sourceName}
          publishedAt={props.publishedAt}
          sourceUrl={props.sourceUrl}
        />
      </div>
    </article>
  );
}
