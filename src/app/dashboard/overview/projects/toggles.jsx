'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function Toggles() {
  const [view, setView] = useState('list');

  return (
    <div className="flex items-center gap-[2px] rounded-[8px] border border-[#1c1c1c]/10 bg-[#fbfbfb] p-[2px]">
      
      {/* "Grid" Button (Left) */}
      <button 
        onClick={() => setView('grid')}
        className={`relative flex h-7 items-center justify-center rounded-[6px] px-3 outline-none focus:outline-none ${
          view === 'grid' ? 'text-white' : 'text-[#1c1c1c]/60 hover:text-[#1c1c1c]'
        } transition-colors duration-200`}
      >
        {view === 'grid' && (
          <motion.div
            layoutId="toggle-active-pill"
            className="absolute inset-0 rounded-[6px] bg-[#1c1c1c] shadow-sm"
            transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
          />
        )}
        <div className="relative z-10 flex items-center gap-1.5">
          <svg className="h-[16px] w-[16px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
          <span className="text-[13px] font-medium">Grid</span>
        </div>
      </button>

      {/* "List" Button (Right) */}
      <button 
        onClick={() => setView('list')}
        className={`relative flex h-7 items-center justify-center rounded-[6px] px-3 outline-none focus:outline-none ${
          view === 'list' ? 'text-white' : 'text-[#1c1c1c]/60 hover:text-[#1c1c1c]'
        } transition-colors duration-200`}
      >
        {view === 'list' && (
          <motion.div
            layoutId="toggle-active-pill"
            className="absolute inset-0 rounded-[6px] bg-[#1c1c1c] shadow-sm"
            transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
          />
        )}
        <div className="relative z-10 flex items-center gap-1.5">
          <svg className="h-[16px] w-[16px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
          </svg>
          <span className="text-[13px] font-medium">List</span>
        </div>
      </button>
      
    </div>
  );
}
