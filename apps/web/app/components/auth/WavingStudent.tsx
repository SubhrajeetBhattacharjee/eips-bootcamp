'use client';

import React, { useEffect, useRef } from 'react';

export function WavingStudent() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.defaultMuted = true;
      video.muted = true;
      video.playsInline = true;
      video.play().catch(() => {});
    }
  }, []);

  return (
    <div className="relative w-full max-w-[440px] mx-auto flex flex-col items-center select-none py-2">
      {/* Subtle ring behind the character */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-[#f7f8f2] border-2 border-dashed border-[#075945]/15" />

      {/* Floating badge 1: EIP-4844 */}
      <div className="absolute top-8 -left-2 sm:left-0 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border-2 border-[#075945]/25 text-xs font-mono font-bold text-[#075945] shadow-md animate-[bounce_4.5s_ease-in-out_infinite]">
        <span>EIP-4844 · Blobs</span>
      </div>

      {/* Floating badge 2: ERC-4337 */}
      <div className="absolute bottom-16 -right-2 sm:right-0 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ffd359] border border-[#111]/15 text-xs font-mono font-bold text-[#111] shadow-md animate-[bounce_5.5s_ease-in-out_infinite_1s]">
        <span>ERC-4337 · Smart Accounts</span>
      </div>

      {/* Floating badge 3: Network live connection */}
      <div className="absolute bottom-4 -left-2 sm:left-2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-gray-200 text-[11px] font-mono text-[#333] shadow-sm">
        <span className="w-2 h-2 rounded-full bg-[#0e7955] animate-pulse" />
        <span>Campus Live</span>
      </div>

      {/* Main Character: Native H.264 Video with multiply blend + edge fade */}
      <div className="relative w-full max-w-[420px] aspect-[16/9] flex items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          width={1280}
          height={720}
          poster="/student-wave-poster.png"
          className="w-full h-full object-contain pointer-events-none mix-blend-multiply"
          style={{
            maskImage: 'radial-gradient(ellipse 78% 74% at 50% 48%, black 45%, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(ellipse 78% 74% at 50% 48%, black 45%, transparent 78%)',
          }}
        >
          <source src="/student-wave.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Soft Grounding Pedestal Shadow under character */}
      <div className="pointer-events-none w-56 sm:w-64 h-4 -mt-2 rounded-full bg-[#075945]/10" />

    </div>
  );
}
