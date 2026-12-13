import React from 'react';
import { motion } from 'motion/react';

interface TopicPillProps {
  label: string;
  /** Stories in this topic; a topic with none cannot be picked. */
  count?: number;
  isActive?: boolean;
  onClick?: () => void;
}

export default function TopicPill({ label, count, isActive, onClick }: TopicPillProps) {
  const empty = count === 0;

  return (
    <button
      onClick={onClick}
      type="button"
      aria-pressed={isActive}
      disabled={empty}
      className={`relative min-w-[104px] px-4 sm:w-[175px] h-[30px] rounded-full border border-neutral-300 flex items-center justify-center gap-1.5 transition-colors ${
        isActive
          ? 'bg-[#F6E0B5] font-bold text-[#32302f]'
          : empty
            ? 'bg-[#e9e0d4]/60 text-[#847f7c]/60 cursor-not-allowed'
            : 'bg-[#e9e0d4] text-[#847f7c] hover:bg-[#F6E0B5]/50'
      }`}
    >
      <span className="font-display text-[14px] z-10">{label}</span>
      {count !== undefined && (
        <span className="font-display text-[11px] font-normal text-[#847f7c] z-10 tabular-nums">{count}</span>
      )}
      {isActive && (
        <motion.div
          layoutId="active-pill"
          className="absolute inset-0 rounded-full border-2 border-[#32302f] pointer-events-none"
          initial={false}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      )}
    </button>
  );
}
