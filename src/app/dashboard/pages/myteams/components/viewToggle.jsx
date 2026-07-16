'use client';
import { motion } from 'framer-motion';
import { useSelection } from '../../../../../context/selectionContext';

export default function ViewToggle({ viewType, setViewType }) {
  const { selectedUsers = [], clearSelection } = useSelection() || {};
  const selectedCount = selectedUsers?.length || 0;

  return (
    <div className="flex items-center gap-3">
      {/* View Toggles */}
      <div className="flex items-center gap-[2px] rounded-[8px] border border-[#1c1c1c]/10 bg-[#fbfbfb] p-[2px]">
        {/* "List" Button (Left) */}
        <button 
          onClick={() => setViewType('list')}
          className={`relative flex h-7 items-center justify-center rounded-[6px] px-3 outline-none focus:outline-none ${
            viewType === 'list' ? 'text-white' : 'text-[#1c1c1c]/60 hover:text-[#1c1c1c]'
          } transition-colors duration-200`}
        >
          {viewType === 'list' && (
            <motion.div
              layoutId="myteams-toggle-active-pill"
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

        {/* "Grid" Button (Right) */}
        <button 
          onClick={() => setViewType('grid')}
          className={`relative flex h-7 items-center justify-center rounded-[6px] px-3 outline-none focus:outline-none ${
            viewType === 'grid' ? 'text-white' : 'text-[#1c1c1c]/60 hover:text-[#1c1c1c]'
          } transition-colors duration-200`}
        >
          {viewType === 'grid' && (
            <motion.div
              layoutId="myteams-toggle-active-pill"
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
      </div>

      {/* Selected Items Action Bar */}
      {selectedCount > 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="flex h-8 items-center gap-2 rounded-[8px] border border-[#1c1c1c]/10 bg-white px-1 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
        >
          <button 
            onClick={clearSelection}
            className="flex h-6 w-6 items-center justify-center rounded-[4px] text-[#1c1c1c]/50 transition-colors hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
            title="Clear Selection"
          >
            <svg className="h-[14px] w-[14px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          <div className="flex items-center justify-center border-x border-[#1c1c1c]/10 px-2.5">
            <span className="text-[13px] font-medium text-[#1c1c1c]">{selectedCount} Selected</span>
          </div>

          <button 
            className="flex h-6 w-6 items-center justify-center rounded-[4px] text-red-500 transition-colors hover:bg-red-50 hover:text-red-600"
            title="Delete Selected"
          >
            <svg className="h-[14px] w-[14px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </motion.div>
      )}
    </div>
  );
}
