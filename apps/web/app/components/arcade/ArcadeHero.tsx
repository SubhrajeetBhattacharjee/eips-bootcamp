'use client';

import React from 'react';
import Link from 'next/link';
import { Gamepad2, Coins, Plus, ShieldCheck, Trophy } from 'lucide-react';

interface ArcadeHeroProps {
  coinBalance: number;
  playerLevel: number;
  onOpenTopUp: () => void;
}

export function ArcadeHero({
  coinBalance,
  playerLevel,
  onOpenTopUp,
}: ArcadeHeroProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-card border-2 border-[#111] dark:border-white/20 p-6 sm:p-8 shadow-[5px_5px_0px_#0e7955] dark:shadow-[5px_5px_0px_#f8bd36]">
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left Column: Heading & Subtitle */}
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d8f0dd] dark:bg-[#075945]/40 border border-[#075945]/25 text-[#075945] dark:text-[#61d9b9] text-xs font-bold uppercase tracking-wider">
            <Gamepad2 size={14} />
            <span>ETHShala Arcade · Web3 Mini-Games</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-foreground tracking-tight leading-[1.02]">
            Learn Ethereum.{' '}
            <span className="text-[#075945] dark:text-[#61d9b9]">
              Play Arcades.
            </span>{' '}
            <span className="text-[#d97706] dark:text-[#f8bd36]">Earn Coins.</span>
          </h1>

          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Sharpen your EVM memory, practice spotting Web3 scams, and earn ETHShala Coins (ESHC) for every round you complete!
          </p>
        </div>

        {/* Right Column: Coin Balance Display & Top Up */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
          <div className="flex items-center gap-3 p-3.5 px-4 rounded-xl bg-[#f7f8f2] dark:bg-[#06100e] border-2 border-[#111] dark:border-white/20 shadow-[4px_4px_0px_#f8bd36]">
            <div className="w-10 h-10 rounded-xl bg-[#ffd359]/20 border border-[#ffd359]/40 flex items-center justify-center text-amber-500 shadow-xs shrink-0">
              <Coins size={22} />
            </div>

            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                  Coin Balance
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#f8bd36]" />
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-foreground font-mono">
                  {coinBalance.toLocaleString()}
                </span>
                <span className="text-xs font-black text-amber-600 dark:text-amber-400">
                  ESHC
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenTopUp}
              className="ml-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-amber-950 text-xs font-black uppercase tracking-wider transition-all duration-150 shadow-xs hover:scale-105 active:scale-95 cursor-pointer shrink-0"
              title="Top Up ETHShala Coins"
            >
              <Plus size={13} strokeWidth={3} />
              <span>Top Up</span>
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 text-[11px] font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck size={12} />
              <span>Fair Play Rewards</span>
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-foreground">
              <Trophy size={12} className="text-amber-500" />
              <span>Level {playerLevel} Scholar</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ArcadeHero;
