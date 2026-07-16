// components/Navbar/Navbar.jsx
'use client';

import NameBadge from './NameBadge';
import FavRec from './FavRec';
import Pages from './Pages';
import Overview from './Overview';
import Spaces from './Spaces';
import NavFooter from './NavFooter';

export default function Navbar({ toggleNavbar }) {
  return (
    <div className="fixed top-0 left-0 flex h-screen w-[224px] flex-col overflow-visible border-r border-[#1c1c1c]/10 bg-white z-10">
      <div className="flex h-full w-full flex-col justify-between">
        <div className="flex w-full flex-col flex-1 overflow-hidden">
          
          {/* Top Header Section (Exactly matches TopNav h-16) */}
          <div className="flex h-16 w-full items-center border-b border-[#1c1c1c]/10 px-3">
            <div className="w-full">
              <NameBadge />
            </div>
          </div>

          {/* Search Section */}
          <div className="relative w-[196px] mx-3 mt-5 mb-4">
            <div className="flex w-full cursor-text items-center gap-2 rounded-[6px] border border-[#1c1c1c]/10 bg-transparent px-2 py-[5px] shadow-sm transition-colors focus-within:border-[#1c1c1c]/20 hover:bg-[#f4f4f4]/50">
              <svg className="h-[15px] w-[15px] text-[#1c1c1c]/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input 
                type="text" 
                placeholder="Find..." 
                className="w-full bg-transparent text-[14px] text-[#1c1c1c] outline-none placeholder:text-[#1c1c1c]/50"
              />
              <span className="flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[4px] border border-[#1c1c1c]/10 text-[11px] font-medium text-[#1c1c1c]/50">
                F
              </span>
            </div>

            {/* Floating Collapse Button */}
            <button 
              onClick={toggleNavbar}
              className="absolute -right-[27px] top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#1c1c1c]/10 bg-white shadow-[0_2px_4px_rgba(0,0,0,0.02)] text-[#1c1c1c]/50 transition-colors hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
            >
              <svg className="h-[10px] w-[10px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          </div>

          <div className="flex w-[196px] flex-1 flex-col gap-4 mx-3 overflow-y-auto pb-4 [&::-webkit-scrollbar]:w-[2px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[#1c1c1c]/10 hover:[&::-webkit-scrollbar-thumb]:bg-[#1c1c1c]/20">
            <FavRec />
            <Overview />
            <Pages />
            <Spaces />
          </div>
        </div>
        <NavFooter />
      </div>
    </div>
  );
}
