'use client'; // Error boundaries must be Client Components

import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

/** Shown instead of the page if rendering it throws. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error('[page] Render failed:', error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#F2F2F2] flex items-center justify-center px-4">
      <div className="w-full max-w-[560px] flex flex-col items-center gap-3 rounded-xl border border-neutral-300 bg-[#F4EEE0] px-6 py-14 text-center shadow-sm">
        <p className="font-display font-bold text-lg text-[#8b7355]">LazyNews</p>
        <h1 className="font-body text-[26px] sm:text-[30px] text-[#32302f]">Something broke on our end.</h1>
        <p className="font-display text-[15px] text-[#847f7c]">
          The news is still out there. Give it another try in a moment.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-2 flex items-center gap-1.5 px-4 py-2 rounded-full border border-neutral-300 bg-[#e9e0d4] hover:bg-[#F6E0B5] transition-colors font-display text-[14px] text-[#32302f]"
        >
          <RefreshCw className="w-4 h-4" aria-hidden />
          Try again
        </button>
      </div>
    </main>
  );
}
