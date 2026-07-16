'use client';
import { useSearch } from '../../../../../context/teamSearchContext';
import { ActionMenu, ActionMenuGroup, ActionMenuItem, ActionMenuDivider } from '../../../../../components/ui/ActionMenu';

export default function TopNav({ onAddUserClick, viewToggle }) {
  const { searchQuery, setSearchQuery } = useSearch();

  return (
    <div className="flex w-full shrink-0 items-center justify-between bg-white px-6 py-4">
      
      {/* Left Side: Toggles & Search */}
      <div className="flex items-center gap-4">
        {viewToggle}

        {/* Search Bar */}
        <div className="active-input flex h-8 items-center gap-2 px-2.5 hover:bg-[#f4f4f4]/50">
          <svg className="h-3.5 w-3.5 text-[#1c1c1c]/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Search team..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-[180px] bg-transparent text-[13px] text-[#1c1c1c] outline-none placeholder:text-[#1c1c1c]/40"
          />
        </div>
      </div>

      {/* Right Side: Add User & Actions */}
      <div className="flex items-center gap-3">
        
        {/* Add User Button */}
        <button 
          onClick={onAddUserClick}
          className="flex h-8 items-center justify-center gap-1.5 rounded-[6px] bg-[#1c1c1c] px-3.5 text-white transition-colors hover:bg-black/80"
        >
          <svg className="h-[14px] w-[14px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="text-[13px] font-medium">Add User</span>
        </button>

        {/* Action Menu (Filter & Roles) */}
        <ActionMenu
          align="right"
          trigger={
            <button className="flex h-8 items-center gap-1.5 rounded-[6px] bg-transparent px-3 text-[#1c1c1c]/70 transition-colors hover:bg-[#f4f4f4] hover:text-[#1c1c1c]">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              <span className="text-[13px] font-medium">Filter</span>
            </button>
          }
        >
          <ActionMenuGroup title="Team Actions">
            <ActionMenuItem label="Manage Roles" />
            <ActionMenuItem label="Export Users" />
          </ActionMenuGroup>
          <ActionMenuDivider />
          <ActionMenuGroup title="Filter By">
            <ActionMenuItem label="Active Members" />
            <ActionMenuItem label="Pending Invites" />
          </ActionMenuGroup>
        </ActionMenu>
        
      </div>
    </div>
  );
}
