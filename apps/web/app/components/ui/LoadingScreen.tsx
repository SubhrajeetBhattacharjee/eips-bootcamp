"use client";

import React from 'react';

export default function LoadingScreen({
  text = "Loading...",
  fullScreen = true,
}: {
  text?: string;
  fullScreen?: boolean;
}) {
  return (
    <div
      className={`${
        fullScreen ? 'fixed inset-0 z-50' : 'w-full h-full min-h-[380px] rounded-2xl'
      } flex flex-col items-center justify-center bg-[#fcfbf7] dark:bg-[#06100e] px-6`}
    >
      <div className="w-full max-w-md flex flex-col items-center">
        {/* Track Stage: Pixel Runner Chasing Pixel Ethereum Trail */}
        <div className="relative w-full h-32 rounded-2xl border-2 border-[#111] dark:border-white/20 bg-[#f7f8f2] dark:bg-[#0a1a16] shadow-[5px_5px_0px_#0e7955] dark:shadow-[5px_5px_0px_rgba(97,217,185,0.25)] overflow-hidden mb-6">
          {/* Subtle 24px blueprint path lines */}
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(#0e7955 1px, transparent 1px), linear-gradient(90deg, #0e7955 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          {/* Track Ground Line */}
          <div className="absolute bottom-5 inset-x-0 h-[3px] bg-[#075945] dark:bg-[#61d9b9]" />

          {/* Moving dashed pixel path ties */}
          <div className="absolute bottom-2.5 left-0 flex gap-6 eth-path-scroll pointer-events-none">
            {Array.from({ length: 18 }).map((_, idx) => (
              <span
                key={idx}
                className="w-4 h-1 bg-[#075945]/35 dark:bg-[#61d9b9]/35 block shrink-0"
              />
            ))}
          </div>

          {/* Pixel Character + Trail of Pixel Ethereum Diamonds along the track */}
          <div className="absolute bottom-5 left-0 w-full h-20 pointer-events-none">
            <div className="eth-chase-runner flex items-end gap-5">
              {/* Pixel Runner Character (Emerald Hoodie Student) */}
              <div className="relative flex flex-col items-center">
                {/* Pixel Dust Puffs behind feet */}
                <div className="absolute -left-5 bottom-1 flex gap-1 eth-dust-puff">
                  <span className="w-1.5 h-1.5 bg-[#075945]/45 dark:bg-[#61d9b9]/50 block" />
                  <span className="w-1 h-1 bg-[#f8bd36]/70 block mt-0.5" />
                </div>

                {/* Crisp 16x16 Pixel Art Runner SVG */}
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 16 16"
                  shapeRendering="crispEdges"
                  className="eth-runner-bob"
                  aria-hidden="true"
                >
                  {/* Hair */}
                  <rect x="5" y="1" width="6" height="2" fill="#111111" />
                  <rect x="4" y="2" width="1" height="2" fill="#111111" />
                  {/* Headband (Sunflower Gold) */}
                  <rect x="5" y="3" width="6" height="1" fill="#ffd359" />
                  {/* Face */}
                  <rect x="5" y="4" width="6" height="3" fill="#f5cba7" />
                  <rect x="9" y="5" width="1" height="1" fill="#111111" />
                  {/* Emerald Hoodie Torso */}
                  <rect x="4" y="7" width="7" height="4" fill="#075945" />
                  <rect x="6" y="8" width="3" height="2" fill="#61d9b9" />
                  {/* Forward swinging arm */}
                  <rect x="11" y="7" width="2" height="2" fill="#064a3a" />
                  <rect x="12" y="8" width="1" height="1" fill="#f5cba7" />
                  {/* Backpack */}
                  <rect x="3" y="7" width="1" height="3" fill="#ffd359" />
                  {/* Pants + Running Legs (Frame A / B toggled by CSS) */}
                  <g className="eth-legs-a">
                    <rect x="5" y="11" width="2" height="3" fill="#1e293b" />
                    <rect x="9" y="11" width="2" height="2" fill="#0f172a" />
                    <rect x="5" y="14" width="3" height="1" fill="#ffd359" />
                    <rect x="9" y="13" width="3" height="1" fill="#ffd359" />
                  </g>
                  <g className="eth-legs-b">
                    <rect x="4" y="11" width="2" height="2" fill="#1e293b" />
                    <rect x="8" y="11" width="2" height="3" fill="#0f172a" />
                    <rect x="3" y="13" width="2" height="1" fill="#ffd359" />
                    <rect x="8" y="14" width="3" height="1" fill="#ffd359" />
                  </g>
                </svg>
              </div>

              {/* Chased Trail of 3 Pixel Ethereum Diamonds */}
              <div className="flex items-center gap-3.5 pb-3">
                {[0, 1, 2].map((i) => (
                  <svg
                    key={i}
                    width={24 - i * 3}
                    height={30 - i * 3}
                    viewBox="0 0 12 16"
                    shapeRendering="crispEdges"
                    className="eth-diamond-float"
                    style={{ animationDelay: `${i * 140}ms` }}
                    aria-hidden="true"
                  >
                    {/* Top pyramid */}
                    <rect x="5" y="1" width="2" height="2" fill={i === 0 ? '#ffd359' : '#61d9b9'} />
                    <rect x="4" y="3" width="4" height="2" fill={i === 0 ? '#ffd359' : '#61d9b9'} />
                    <rect x="2" y="5" width="8" height="3" fill={i === 0 ? '#f8bd36' : '#0e7955'} />
                    <rect x="4" y="8" width="4" height="1" fill="#075945" />
                    {/* Bottom pyramid */}
                    <rect x="3" y="10" width="6" height="2" fill={i === 0 ? '#f8bd36' : '#34d399'} />
                    <rect x="5" y="12" width="2" height="2" fill={i === 0 ? '#ffd359' : '#075945'} />
                  </svg>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Status Text & Pixel Progress Track */}
        <p className="text-xs sm:text-sm font-mono font-bold uppercase tracking-[0.2em] text-[#075945] dark:text-[#61d9b9] text-center">
          {text}
        </p>

        <div className="w-56 h-2.5 bg-muted border border-[#111]/30 dark:border-white/20 rounded-full overflow-hidden mt-3 p-0.5">
          <div className="h-full bg-[#0e7955] dark:bg-[#61d9b9] rounded-full eth-bar-slide w-1/3" />
        </div>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes ethChaseMove {
              0% { transform: translateX(-180px); }
              100% { transform: translateX(460px); }
            }
            @keyframes ethRunnerBob {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-3px); }
            }
            @keyframes ethToggleA {
              0%, 49% { opacity: 1; }
              50%, 100% { opacity: 0; }
            }
            @keyframes ethToggleB {
              0%, 49% { opacity: 0; }
              50%, 100% { opacity: 1; }
            }
            @keyframes ethDiamondFloat {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-5px); }
            }
            @keyframes ethPathScroll {
              0% { transform: translateX(0px); }
              100% { transform: translateX(-80px); }
            }
            @keyframes ethBarSlide {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(320%); }
            }
            .eth-chase-runner {
              animation: ethChaseMove 3.2s linear infinite;
              will-change: transform;
            }
            .eth-runner-bob {
              animation: ethRunnerBob 0.28s steps(2) infinite;
            }
            .eth-legs-a {
              animation: ethToggleA 0.28s steps(1) infinite;
            }
            .eth-legs-b {
              animation: ethToggleB 0.28s steps(1) infinite;
            }
            .eth-diamond-float {
              animation: ethDiamondFloat 0.6s ease-in-out infinite;
            }
            .eth-path-scroll {
              animation: ethPathScroll 0.65s linear infinite;
            }
            .eth-bar-slide {
              animation: ethBarSlide 1.4s ease-in-out infinite;
            }
          `,
        }}
      />
    </div>
  );
}
