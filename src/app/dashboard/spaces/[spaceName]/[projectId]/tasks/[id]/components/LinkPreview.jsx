'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function LinkPreview({ url }) {
  const { data, error } = useSWR(`/api/link-preview?url=${encodeURIComponent(url)}`, fetcher, {
    revalidateOnFocus: false,
    shouldRetryOnError: false
  });

  if (error) return null; // Silently fail if we can't get preview
  if (!data) return (
    <div className="mt-2 w-full max-w-sm border border-gray-100 rounded-lg h-24 bg-gray-50 animate-pulse flex items-center justify-center text-gray-400 text-xs">
      Loading preview...
    </div>
  );

  return (
    <a 
      href={data.url} 
      target="_blank" 
      rel="noopener noreferrer" 
      className="mt-2 flex flex-col md:flex-row max-w-sm border border-gray-200 rounded-lg overflow-hidden hover:bg-gray-50 transition-colors block bg-white"
      onClick={(e) => e.stopPropagation()} // Prevent triggering parent clicks
    >
      {data.image && (
        <div className="w-full md:w-24 h-32 md:h-24 shrink-0 bg-gray-100 flex items-center justify-center border-r border-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={data.image} 
            alt={data.title || "Link preview"} 
            className="w-full h-full object-cover"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        </div>
      )}
      <div className="p-3 flex flex-col justify-center flex-1 min-w-0">
        <div className="text-[10px] uppercase font-semibold tracking-wider text-gray-400 mb-1 truncate">
          {data.domain}
        </div>
        <div className="text-sm font-semibold text-gray-800 line-clamp-1 mb-1 leading-tight">
          {data.title || data.url}
        </div>
        {data.description && (
          <div className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
            {data.description}
          </div>
        )}
      </div>
    </a>
  );
}
