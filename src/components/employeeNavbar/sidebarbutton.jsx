'use client';
import clsx from 'classnames';
import { useRouter } from 'next/navigation';

export default function SidebarButton({
  isActive,
  onClick,
  label,
  iconUrl,
  href,
}) {
  const router = useRouter();

  const handleClick = () => {
    onClick();
    router.push(href);
  };

  return (
    <div
      onClick={handleClick}
      className={clsx(
        'flex items-center flex-wrap shrink-0 gap-1 overflow-hidden relative px-2 py-1 pl-7 rounded-lg cursor-pointer z-20',
        isActive && 'bg-gray-100'
      )}
    >
      {/* Left rectangle indicator */}
      <div
        className={clsx(
          'absolute w-1 h-4 bg-[url("https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-05-03/s4y0cgeKry.png")] bg-no-repeat bg-center bg-[length:100%_100%] z-30 transition-all',
          isActive ? 'left-0' : '-left-1.5'
        )}
      ></div>

      {/* Icon and text wrapper */}
      <div className="flex items-center flex-grow basis-0 gap-1 z-30">
        {/* Icon */}
        <div className="flex items-center justify-center w-5 rounded z-30">
          <div
            className="w-5 h-5 bg-no-repeat bg-center bg-cover"
            style={{ backgroundImage: `url(${iconUrl})` }}
          ></div>
        </div>

        {/* Label */}
        <div className="flex flex-col items-start justify-center w-[49px] z-30">
          <span className="text-[#1c1c1c] text-sm leading-5 font-normal whitespace-nowrap font-[Inter]">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}
