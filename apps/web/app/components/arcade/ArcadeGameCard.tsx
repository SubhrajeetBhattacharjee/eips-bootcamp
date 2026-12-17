'use client';

import React from 'react';
import Link from 'next/link';
import { Play, Sparkles, Clock, Coins, Flame, ShieldAlert, Cpu, ArrowRight } from 'lucide-react';

export interface GameCardData {
  id: string;
  title: string;
  tagline: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  duration: string;
  xpReward: number;
  coinReward: number;
  status: 'available' | 'coming_soon';
  route: string;
  category: string;
  accentColor: 'emerald' | 'amber' | 'cyan' | 'purple';
  icon: 'memory' | 'scam' | 'gas' | 'puzzle';
}

interface ArcadeGameCardProps {
  game: GameCardData;
}

export function ArcadeGameCard({ game }: ArcadeGameCardProps) {
  const isAvailable = game.status === 'available';

  const difficultyColors = {
    Easy: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    Medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    Hard: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  };

  const accentStyles = {
    emerald: {
      border: 'hover:border-emerald-500/60',
      badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      button: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20',
      glow: 'from-emerald-500/20 via-emerald-500/5 to-transparent',
    },
    amber: {
      border: 'hover:border-amber-500/60',
      badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      button: 'bg-amber-500 hover:bg-amber-400 text-amber-950 shadow-amber-900/20',
      glow: 'from-amber-500/20 via-amber-500/5 to-transparent',
    },
    cyan: {
      border: 'hover:border-cyan-500/60',
      badge: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
      button: 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/20',
      glow: 'from-cyan-500/20 via-cyan-500/5 to-transparent',
    },
    purple: {
      border: 'hover:border-purple-500/60',
      badge: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
      button: 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-900/20',
      glow: 'from-purple-500/20 via-purple-500/5 to-transparent',
    },
  }[game.accentColor];

  const renderGameThumbnail = () => {
    switch (game.icon) {
      case 'memory':
        return (
          <div className="relative w-full h-44 rounded-2xl bg-linear-to-br from-emerald-950/80 via-card to-card/90 border border-emerald-500/20 flex items-center justify-center overflow-hidden p-4 group-hover:scale-[1.01] transition-transform">
            <div className="absolute inset-0 bg-radial from-emerald-500/10 to-transparent pointer-events-none" />
            <div className="grid grid-cols-4 gap-2 w-full max-w-[240px]">
              {['0x1', 'EIP', 'EVM', 'ETH', 'GAS', '0x1', 'GAS', 'EVM'].map((tag, i) => (
                <div
                  key={i}
                  className={`h-10 rounded-lg flex items-center justify-center font-mono font-black text-[11px] border shadow-xs transition-all ${
                    i === 0 || i === 5
                      ? 'bg-emerald-500/30 text-emerald-400 border-emerald-400/50 scale-105 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                      : i === 2 || i === 7
                      ? 'bg-amber-500/25 text-amber-300 border-amber-400/40'
                      : 'bg-card/80 text-muted-foreground/60 border-border/80'
                  }`}
                >
                  {tag}
                </div>
              ))}
            </div>
            <div className="absolute bottom-2.5 right-3 flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-card/90 border border-border text-[10px] font-mono text-emerald-400 font-bold">
              <span>Card Match</span>
            </div>
          </div>
        );

      case 'scam':
        return (
          <div className="relative w-full h-44 rounded-2xl bg-linear-to-br from-amber-950/80 via-card to-card/90 border border-amber-500/20 flex items-center justify-center overflow-hidden p-4 group-hover:scale-[1.01] transition-transform">
            <div className="absolute inset-0 bg-radial from-amber-500/10 to-transparent pointer-events-none" />
            <div className="space-y-2 w-full max-w-[260px]">
              <div className="flex items-center justify-between p-2 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold animate-pulse">
                <span className="flex items-center gap-1.5">
                  <ShieldAlert size={14} />
                  <span>Fake AirDrop .xyz</span>
                </span>
                <span className="text-[10px] uppercase bg-rose-950 px-1.5 py-0.5 rounded text-rose-400 font-mono">
                  SCAM
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <span>ethereum.org</span>
                </span>
                <span className="text-[10px] uppercase bg-emerald-950 px-1.5 py-0.5 rounded text-emerald-400 font-mono">
                  LEGIT
                </span>
              </div>
            </div>
            <div className="absolute bottom-2.5 right-3 flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-card/90 border border-border text-[10px] font-mono text-amber-400 font-bold">
              <span>Spot the Scam</span>
            </div>
          </div>
        );

      default:
        return (
          <div className="relative w-full h-44 rounded-2xl bg-muted/40 border border-border/80 flex items-center justify-center overflow-hidden">
            <Cpu size={40} className="text-muted-foreground/40 animate-pulse" />
          </div>
        );
    }
  };

  return (
    <div
      className={`rounded-2xl bg-card border-2 border-[#dcdad3] dark:border-white/15 p-5 sm:p-6 shadow-[5px_5px_0px_#0e7955] dark:shadow-[5px_5px_0px_rgba(97,217,185,0.25)] transition-all duration-200 flex flex-col justify-between space-y-5 group hover:-translate-y-1 ${accentStyles.border}`}
    >
      <div className="space-y-4">
        {/* Game Thumbnail */}
        {renderGameThumbnail()}

        {/* Header Tags: Category & Difficulty */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <span
            className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${accentStyles.badge}`}
          >
            {game.category}
          </span>

          <div className="flex items-center gap-1.5">
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                difficultyColors[game.difficulty]
              }`}
            >
              {game.difficulty}
            </span>
            <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
              <Clock size={11} />
              <span>{game.duration}</span>
            </span>
          </div>
        </div>

        {/* Game Title & Description */}
        <div className="space-y-1.5">
          <h3 className="text-xl font-black text-foreground tracking-tight group-hover:text-primary transition-colors flex items-center justify-between">
            <span>{game.title}</span>
            {isAvailable ? (
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                Playable
              </span>
            ) : (
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
                Coming Soon
              </span>
            )}
          </h3>
          <p className="text-xs font-semibold text-muted-foreground leading-snug">
            {game.tagline}
          </p>
          <p className="text-xs text-muted-foreground/80 leading-relaxed pt-1">
            {game.description}
          </p>
        </div>

        {/* Rewards Section */}
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/40 border border-border/60 text-xs">
          <div className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
            <Sparkles size={13} />
            <span>+{game.xpReward} XP</span>
          </div>
          <span className="text-muted-foreground/40">·</span>
          <div className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
            <Coins size={13} />
            <span>+{game.coinReward} ESHC</span>
          </div>
        </div>
      </div>

      {/* Launch Action Button */}
      <div className="pt-2">
        {isAvailable ? (
          <Link
            href={game.route}
            className={`w-full py-3 px-4 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-md hover:scale-[1.02] active:scale-[0.98] ${accentStyles.button}`}
          >
            <Play size={14} className="fill-current" />
            <span>Launch Game</span>
            <ArrowRight size={13} />
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="w-full py-3 px-4 rounded-2xl font-bold text-xs uppercase tracking-wider bg-muted text-muted-foreground border border-border cursor-not-allowed opacity-80 flex items-center justify-center gap-2"
          >
            <span>Launching in Task 2</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default ArcadeGameCard;
