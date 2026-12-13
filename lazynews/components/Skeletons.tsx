import React from 'react';

/** Mirrors HeroCard: image and summary in one row, title across the full width. */
export function HeroCardSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-3 sm:gap-4 rounded-xl border border-neutral-200 bg-[#e5e5e5] p-3 sm:p-4 shadow-sm animate-pulse">
      <div className="grid grid-cols-1 gap-3 lg:h-[420px] lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-4">
        <div className="h-[240px] sm:h-[340px] lg:h-full rounded-lg bg-[#d2cac5]" />
        <div className="h-[180px] lg:h-full rounded-lg bg-[#d2cac5]" />
      </div>
      <div className="flex flex-col gap-2 px-1 sm:px-2 pb-1">
        <div className="h-4 w-48 rounded bg-[#d2cac5]" />
        <div className="h-8 lg:h-10 w-full rounded bg-[#d2cac5]" />
        <div className="h-8 lg:h-10 w-2/3 rounded bg-[#d2cac5]" />
      </div>
    </div>
  );
}

export function BangerCarouselCardSkeleton() {
  return (
    <div className="relative w-full sm:w-[392px] h-[200px] shrink-0 border border-neutral-200 rounded-xl p-[12px] shadow-sm overflow-hidden bg-[#e5e5e5] animate-pulse flex flex-col gap-[8px]">
      <div className="w-full h-full bg-[#d2cac5] rounded-lg" />
      <div className="w-full h-[46px] bg-[#d2cac5] rounded-lg shrink-0" />
    </div>
  );
}
