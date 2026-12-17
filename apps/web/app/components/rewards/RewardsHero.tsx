// apps/web/app/components/rewards/RewardsHero.tsx

'use client';

import React from 'react';
import { Gift } from 'lucide-react';

export const RewardsHero: React.FC = () => {
  return (
    <div className="relative mb-12 overflow-hidden rounded-2xl bg-card border-2 border-[#111] dark:border-white/20 p-8 sm:p-10 shadow-[5px_5px_0px_#f8bd36]">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* Left Content */}
        <div className="z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ffd359] text-[#111] text-xs font-extrabold uppercase tracking-wider mb-4">
            <Gift size={14} />
            REWARDS
          </div>
          <div className="flex items-center gap-3 mb-4">
            <h1 className="text-4xl lg:text-5xl font-black text-foreground tracking-tight leading-[1.02]">
              My{' '}
              <span className="text-[#075945] dark:text-[#61d9b9]">
                Rewards
              </span>
            </h1>
          </div>

          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl font-medium">
            Redeem your XP for student perks, badges, and exclusive opportunities.
          </p>
        </div>

        {/* Right Content - Solid Editorial Gift Box */}
        <div className="relative h-64 lg:h-72 flex items-center justify-center">
          <div className="relative z-20 flex items-center justify-center">
            <div className="relative bg-[#0a1a16] border-2 border-[#111] dark:border-white/25 rounded-2xl p-8 shadow-[6px_6px_0px_#0e7955] transform rotate-[2deg]">
              <svg
                width="110"
                height="110"
                viewBox="0 0 120 120"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="25" y="40" width="70" height="60" fill="#075945" rx="4"/>
                <rect x="55" y="35" width="10" height="70" fill="#ffd359" rx="2"/>
                <rect x="20" y="70" width="80" height="10" fill="#ffd359" rx="2"/>
                <circle cx="45" cy="35" r="8" fill="#61d9b9"/>
                <circle cx="75" cy="35" r="8" fill="#61d9b9"/>
                <circle cx="60" cy="32" r="10" fill="#ffd359"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(0);
            opacity: 0.5;
          }
          50% {
            transform: translateY(-18px) translateX(6px);
            opacity: 0.85;
          }
        }

        @keyframes glowBounce {
          0%, 100% {
            transform: translateY(0) scale(1);
          }
          50% {
            transform: translateY(-10px) scale(1.02);
          }
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .animate-glow-bounce {
          animation: glowBounce 3.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};