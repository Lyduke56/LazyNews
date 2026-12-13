import React from 'react';
import { Home } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="w-full flex justify-center py-2.5 bg-[#FFFFFF] bg-opacity-90 backdrop-blur-sm sticky top-0 z-50 border-b border-neutral-200">
      <div className="w-full max-w-[1200px] px-4 xl:px-0 flex items-center justify-between gap-4">
        {/* Left: Logo */}
        <a href="#top-headlines" className="flex items-center gap-2 shrink-0 hover:opacity-70 transition-opacity">
          <Home className="w-5 h-5 text-[#32302f]" strokeWidth={2.5} aria-hidden />
          <span className="font-display font-bold text-lg sm:text-xl text-[#32302f]">LazyNews</span>
        </a>

        {/* Right: Navigation Links ("headlines" is dropped on phones to fit) */}
        <div className="flex items-center gap-4 sm:gap-10 lg:gap-20 font-body text-[14px] sm:text-[16px] text-[#32302f] whitespace-nowrap">
          <a href="#top-headlines" className="hover:opacity-70 hover:underline transition-opacity">top<span className="hidden sm:inline"> headlines</span></a>
          <a href="#other-headlines" className="hover:opacity-70 hover:underline transition-opacity">other<span className="hidden sm:inline"> headlines</span></a>
          <a href="#" className="hover:opacity-70 hover:underline transition-opacity">why?</a>
        </div>
      </div>
    </nav>
  );
}
