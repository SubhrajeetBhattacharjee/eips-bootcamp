'use client';

import React from 'react';
import { RotateCcw, Clock, Trophy, Sparkles, Layers, Flame, Sliders } from 'lucide-react';
import { Difficulty, DIFFICULTY_CONFIGS } from './types';

interface MemoryHeaderProps {
  score: number;
  moves: number;
  matchedPairs: number;
  totalPairs: number;
  timeElapsed: number;
  difficulty: Difficulty;
  combo: number;
  onRestart: () => void;
  onChangeDifficulty: () => void;
  lastMatch: {
    concept: string;
    definition: string;
    explanation: string;
  } | null;
}

export function MemoryHeader({
  score,
  moves,
  matchedPairs,
  totalPairs,
  timeElapsed,
  difficulty,
  combo,
  onRestart,
  onChangeDifficulty,
  lastMatch,
}: MemoryHeaderProps) {
  const config = DIFFICULTY_CONFIGS[difficulty];
  const remainingPairs = totalPairs - matchedPairs;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      {/* HUD Telemetry Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 sm:p-5 rounded-3xl bg-card border border-border shadow-md">
        {/* Metric 1: Score */}
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <Trophy size={13} className="text-amber-500" />
            <span>Score</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-foreground font-mono">
              {score.toLocaleString()}
            </span>
            <span className="text-[10px] font-bold text-amber-500">PTS</span>
          </div>
        </div>

        {/* Metric 2: Time Elapsed */}
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <Clock size={13} className="text-cyan-500" />
            <span>Time</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-foreground font-mono">
              {formatTime(timeElapsed)}
            </span>
          </div>
        </div>

        {/* Metric 3: Moves Count */}
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <Sparkles size={13} className="text-emerald-500" />
            <span>Moves</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-foreground font-mono">
              {moves}
            </span>
            <span className="text-[10px] font-bold text-muted-foreground">FLIPS</span>
          </div>
        </div>

        {/* Metric 4: Pairs Remaining */}
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <Layers size={13} className="text-purple-500" />
            <span>Remaining</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-emerald-500 font-mono">
              {remainingPairs}
            </span>
            <span className="text-[10px] font-bold text-muted-foreground">
              / {totalPairs}
            </span>
          </div>
        </div>

        {/* Controls: Difficulty Badge + Restart */}
        <div className="col-span-2 sm:col-span-1 flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/60">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              {config.label}
            </span>
            {combo > 1 && (
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500 border border-amber-500/40 flex items-center gap-0.5 animate-bounce">
                <Flame size={10} />
                <span>{combo}x Combo</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onChangeDifficulty}
              title="Change Difficulty"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-muted hover:bg-accent text-muted-foreground hover:text-foreground text-[11px] font-bold transition-colors cursor-pointer border border-border"
            >
              <Sliders size={12} />
              <span className="hidden sm:inline">Difficulty</span>
            </button>

            <button
              type="button"
              onClick={onRestart}
              title="Restart Game"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-card hover:bg-accent text-foreground text-[11px] font-bold transition-colors cursor-pointer border border-border shadow-xs"
            >
              <RotateCcw size={12} />
              <span>Restart</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Educational Match Notification Banner */}
      {lastMatch && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Sparkles size={16} />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-black text-foreground">
                <span className="text-emerald-500">{lastMatch.concept}</span>
                <span className="text-muted-foreground">&harr;</span>
                <span className="text-amber-500">{lastMatch.definition}</span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1 sm:line-clamp-none">
                {lastMatch.explanation}
              </p>
            </div>
          </div>

          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500 text-emerald-950 shrink-0 self-end sm:self-center">
            Protocol Verified &check;
          </span>
        </div>
      )}
    </div>
  );
}

export default MemoryHeader;
