'use client';
import { Plus, FileText, UserPlus } from 'lucide-react';
import Link from 'next/link';
import useDialogStore from '../../../../store/useDialogStore';

export default function QuickActionButtons() {
  const { openDialog } = useDialogStore();

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 z-10">
      <button 
        onClick={() => openDialog('project')}
        className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-green-400 hover:bg-green-500 text-[#111827] text-sm font-medium transition-all shadow-sm"
      >
        <Plus className="w-4 h-4" />
        New Project
      </button>
      <button 
        onClick={() => openDialog('task')}
        className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-gray-100 text-[#111827] text-sm font-medium transition-all shadow-sm"
      >
        <FileText className="w-4 h-4" />
        Create Task
      </button>
      <Link href="/dashboard/pages/myteams">
        <button className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1f2937] hover:bg-[#374151] border border-gray-700 text-white text-sm font-medium transition-all">
          <UserPlus className="w-4 h-4" />
          Invite Team
        </button>
      </Link>
    </div>
  );
}
