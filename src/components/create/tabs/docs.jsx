export default function DocsTab() {
  return (
    <>
      <div className="flex flex-1 flex-col gap-5 pt-2">
        <div className="active-input flex h-9 w-full items-center px-3">
          <input
            type="text"
            className="w-full bg-transparent text-[13px] text-[#1c1c1c] outline-none placeholder:text-[#1c1c1c]/40"
            placeholder="Document Title"
          />
        </div>
        <div className="flex min-h-[160px] flex-1 items-center justify-center rounded-[8px] border border-dashed border-[#1c1c1c]/20 bg-[#fbfbfb]">
          <div className="flex flex-col items-center gap-2 text-[#1c1c1c]/50">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            <span className="text-[13px] font-medium">Draft your document content here...</span>
          </div>
        </div>
      </div>

      <div className="mt-auto flex w-full flex-col pt-6">
        <div className="mb-4 h-[1px] w-full bg-[#1c1c1c]/10" />
        <div className="flex w-full items-center justify-end">
          <button className="flex h-8 items-center justify-center rounded-[6px] bg-[#1c1c1c] px-5 text-[13px] font-medium text-white transition-colors hover:bg-black/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)]">
            Create Document
          </button>
        </div>
      </div>
    </>
  );
}