export default function ReminderTab() {
  return (
    <>
      <div className="flex flex-1 flex-col gap-5 pt-2">
        <div className="active-input flex h-9 w-full items-center px-3">
          <input
            type="text"
            className="w-full bg-transparent text-[13px] text-[#1c1c1c] outline-none placeholder:text-[#1c1c1c]/40"
            placeholder="What do you want to be reminded about?"
          />
        </div>
        
        <div className="flex gap-4">
          <div className="flex flex-1 flex-col gap-1.5">
            <label className="text-[13px] font-medium text-[#1c1c1c]/70">Date</label>
            <input
                type="date"
                className="active-input h-9 w-full px-3 text-[13px] text-[#1c1c1c] outline-none"
            />
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <label className="text-[13px] font-medium text-[#1c1c1c]/70">Time</label>
            <input
                type="time"
                className="active-input h-9 w-full px-3 text-[13px] text-[#1c1c1c] outline-none"
            />
          </div>
        </div>

        <div className="flex min-h-[80px] flex-1 items-center justify-center rounded-[8px] border border-dashed border-[#1c1c1c]/20 bg-[#fbfbfb]">
          <div className="flex flex-col items-center gap-2 text-[#1c1c1c]/50">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            <span className="text-[13px] font-medium">Add optional notes...</span>
          </div>
        </div>
      </div>

      <div className="mt-auto flex w-full flex-col pt-6">
        <div className="mb-4 h-[1px] w-full bg-[#1c1c1c]/10" />
        <div className="flex w-full items-center justify-end">
          <button className="flex h-8 items-center justify-center rounded-[6px] bg-[#1c1c1c] px-5 text-[13px] font-medium text-white transition-colors hover:bg-black/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)]">
            Set Reminder
          </button>
        </div>
      </div>
    </>
  );
}