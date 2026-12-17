'use client';

import React from 'react';
import { Trophy, Gamepad2, Coins, Flame, Star, ShieldCheck } from 'lucide-react';

interface ArcadeStatsProps {
  totalGamesPlayed: number;
  highestScore: number | null;
  totalCoinsEarned: number;
  playerLevel: number;
  totalXp: number;
  completedGames?: number;
  bestMemory?: number;
  bestWhack?: number;
  dailyCoinsEarned?: number;
}

export function ArcadeStats({
  totalGamesPlayed,
  highestScore,
  totalCoinsEarned,
  playerLevel,
  totalXp,
  completedGames,
  bestMemory,
  bestWhack,
  dailyCoinsEarned,
}: ArcadeStatsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Player Level */}
      <div className="p-5 rounded-2xl bg-card border-2 border-[#dcdad3] dark:border-white/15 shadow-[4px_4px_0px_#0e7955] dark:shadow-[4px_4px_0px_rgba(97,217,185,0.25)] flex flex-col justify-between space-y-3 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Player Level
          </span>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Star size={16} />
          </div>
        </div>

        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-foreground font-mono">
              Level {playerLevel}
            </span>
          </div>
          <p className="text-xs text-muted-foreground font-medium mt-0.5">
            {totalXp.toLocaleString()} Total XP
          </p>
        </div>

        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-linear-to-r from-emerald-600 to-emerald-400 rounded-full"
            style={{ width: `${Math.min(100, (totalXp % 500) / 5)}%` }}
          />
        </div>
      </div>

      {/* 2. Total Games Played */}
      <div className="p-5 rounded-2xl bg-card border-2 border-[#dcdad3] dark:border-white/15 shadow-[4px_4px_0px_#0e7955] dark:shadow-[4px_4px_0px_rgba(97,217,185,0.25)] flex flex-col justify-between space-y-3 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Total Games Played
          </span>
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
            <Gamepad2 size={16} />
          </div>
        </div>

        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-foreground font-mono">
              {totalGamesPlayed}
            </span>
            <span className="text-xs font-bold text-muted-foreground">ROUNDS</span>
          </div>
          <p className="text-xs text-muted-foreground font-medium mt-0.5">
            {totalGamesPlayed > 0
              ? `${completedGames ?? totalGamesPlayed} Sessions Completed`
              : 'Ready for your first round!'}
          </p>
        </div>

        <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 flex items-center gap-1">
          <span>●</span>
          <span>Educational Arcades</span>
        </div>
      </div>

      {/* 3. Highest Score */}
      <div className="p-5 rounded-2xl bg-card border-2 border-[#dcdad3] dark:border-white/15 shadow-[4px_4px_0px_#f8bd36] flex flex-col justify-between space-y-3 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Highest Score
          </span>
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Trophy size={16} />
          </div>
        </div>

        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-foreground font-mono">
              {highestScore !== null && highestScore > 0 ? highestScore.toLocaleString() : '0'}
            </span>
            <span className="text-xs font-bold text-amber-500">PTS</span>
          </div>
          <p className="text-xs text-muted-foreground font-medium mt-0.5 truncate">
            {bestMemory || bestWhack
              ? `Memory: ${bestMemory || 0} · Whack: ${bestWhack || 0}`
              : (highestScore && highestScore > 0 ? 'Personal Best' : 'Awaiting first score')}
          </p>
        </div>

        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
          <span>●</span>
          <span>Speed &amp; Accuracy</span>
        </div>
      </div>

      {/* 4. Total ETHShala Coins Earned */}
      <div className="p-5 rounded-2xl bg-card border-2 border-[#dcdad3] dark:border-white/15 shadow-[4px_4px_0px_#f8bd36] flex flex-col justify-between space-y-3 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Arcade Coins Earned
          </span>
          <div className="w-8 h-8 rounded-lg bg-[#ffd359]/20 text-amber-600 dark:text-amber-300 flex items-center justify-center">
            <Coins size={16} />
          </div>
        </div>

        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-foreground font-mono">
              {totalCoinsEarned.toLocaleString()}
            </span>
            <span className="text-xs font-black text-amber-600 dark:text-amber-400">ESHC</span>
          </div>
          <p className="text-xs text-muted-foreground font-medium mt-0.5">
            {dailyCoinsEarned !== undefined
              ? `${dailyCoinsEarned}/500 ESHC Earned Today`
              : 'Lifetime Arcade Rewards'}
          </p>
        </div>

        <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
          <ShieldCheck size={12} />
          <span>Base L2 Compatible</span>
        </div>
      </div>
    </div>
  );
}

export default ArcadeStats;
