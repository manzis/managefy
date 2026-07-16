export default function NavFooter() {
  return (
    <div className="flex w-[196px] items-center gap-2 border-t border-[#1c1c1c]/10 pt-4 pb-2 px-2 mt-2">
      <div className="flex h-[20px] w-[20px] items-center justify-center rounded bg-[#1c1c1c] text-white">
        <svg className="h-[14px] w-[14px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>
      <span className="text-[14px] font-[500] font-inter text-[#1c1c1c]">
        Managefy
      </span>
    </div>
  );
}