'use client';
import { useState } from 'react';

export default function FavRec() {
  const [activeTab, setActiveTab] = useState('favorites');

  return (
    <div className="flex flex-col gap-1 pb-2">
      {/* Tabs */}
      <div className="flex w-full items-center gap-1 rounded-lg bg-[#1c1c1c]/5 p-1">
        <button
          className={`flex-1 rounded-md py-1 text-center text-[13px] font-[500] font-inter transition-colors ${
            activeTab === 'favorites'
              ? 'bg-white text-[#1c1c1c] shadow-sm'
              : 'text-[#1c1c1c]/50 hover:text-[#1c1c1c]'
          }`}
          onClick={() => setActiveTab('favorites')}
        >
          Favorites
        </button>
        <button
          className={`flex-1 rounded-md py-1 text-center text-[13px] font-[500] font-inter transition-colors ${
            activeTab === 'recently'
              ? 'bg-white text-[#1c1c1c] shadow-sm'
              : 'text-[#1c1c1c]/50 hover:text-[#1c1c1c]'
          }`}
          onClick={() => setActiveTab('recently')}
        >
          Recently
        </button>
      </div>

      {/* Dummy Content - styled with Tailwind */}
      <div className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-[5px] transition-colors hover:bg-[#f4f4f4]">
        <div className="flex h-4 w-4 items-center justify-center">
          <div className="h-1.5 w-1.5 rounded-full bg-[#1c1c1c]"></div>
        </div>
        <span className="text-[14px] text-[#1c1c1c] font-[500] font-inter">Overview</span>
      </div>

      <div className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-[5px] transition-colors hover:bg-[#f4f4f4]">
        <div className="flex h-4 w-4 items-center justify-center">
          <div className="h-1.5 w-1.5 rounded-full bg-[#1c1c1c]"></div>
        </div>
        <span className="text-[14px] text-[#1c1c1c] font-[500] font-inter">Projects</span>
      </div>
    </div>
  );
}
