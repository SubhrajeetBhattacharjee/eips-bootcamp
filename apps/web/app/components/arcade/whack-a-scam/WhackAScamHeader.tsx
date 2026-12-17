'use client';

import React from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Shield,
  Clock,
  Trophy,
  Zap,
  Flame,
  RotateCcw,
  Sliders,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Difficulty, DIFFICULTY_CONFIGS } from './types';

interface WhackAScamHeaderProps {
  score: number;
  lives: number;
  maxLives: number;
  timeRemaining: number;
  scamsWhacked: number;
  streak: number;
  difficulty: Difficulty;
  lastDebrief: {
    isCorrect: boolean;
    title: string;
    explanation: string;
    points: number;
  } | null;
  onRestart: () => void;
  onChangeDifficulty: () => void;
}

export function WhackAScamHeader({
  score,
  lives,
  maxLives,
  timeRemaining,
  scamsWhacked,
  streak,
  difficulty,
  lastDebrief,
  onRestart,
  onChangeDifficulty,
}: WhackAScamHeaderProps) {
  const config = DIFFICULTY_CONFIGS[difficulty];

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      {/* Telemetry HUD Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 sm:p-5 rounded-3xl bg-card border border-border shadow-md">
        {/* Metric 1: Wallet Shields (Lives) */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
            Wallet Shields
          </span>
          <div className="flex items-center gap-1.5 pt-0.5">
            {Array.from({ length: maxLives }).map((_, idx) => {
              const isAlive = idx < lives;
              return (
                <div
                  key={idx}
                  className={`transition-all duration-300 ${
                    isAlive
                      ? 'text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                      : 'text-muted-foreground/30 scale-90'
                  }`}
                  title={isAlive ? 'Shield Active' : 'Shield Depleted'}
                >
                  <ShieldCheck size={22} className={isAlive ? 'fill-emerald-500/20' : ''} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Metric 2: Score */}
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

        {/* Metric 3: Time Remaining */}
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <Clock size={13} className="text-cyan-500" />
            <span>Time Left</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span
              className={`text-2xl sm:text-3xl font-black font-mono ${
                timeRemaining <= 10 ? 'text-rose-500 animate-pulse' : 'text-foreground'
              }`}
            >
              {formatTime(timeRemaining)}
            </span>
          </div>
        </div>

        {/* Metric 4: Scams Neutralized */}
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <Zap size={13} className="text-rose-500" />
            <span>Scams Caught</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-rose-500 font-mono">
              {scamsWhacked}
            </span>
            <span className="text-[10px] font-bold text-muted-foreground">CAUGHT</span>
          </div>
        </div>

        {/* Controls: Difficulty + Restart */}
        <div className="col-span-2 sm:col-span-1 flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/60">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
              {config.label}
            </span>
            {streak > 1 && (
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center gap-0.5 animate-bounce">
                <Flame size={10} />
                <span>{streak}x Combo</span>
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
              <span className="hidden sm:inline">Tier</span>
            </button>

            <button
              type="button"
              onClick={onRestart}
              title="Restart Game"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-card hover:bg-accent text-foreground text-[11px] font-bold transition-colors cursor-pointer border border-border shadow-xs"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-Time Educational Debrief Toast Banner */}
      {lastDebrief && (
        <div
          className={`p-3.5 sm:p-4 rounded-2xl border shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${
            lastDebrief.isCorrect
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : 'bg-rose-500/10 border-rose-500/30'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                lastDebrief.isCorrect
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-rose-500/20 text-rose-400'
              }`}
            >
              {lastDebrief.isCorrect ? (
                <CheckCircle2 size={16} />
              ) : (
                <XCircle size={16} />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-black text-foreground">
                <span>{lastDebrief.title}</span>
                <span
                  className={`text-[10px] font-mono font-bold ${
                    lastDebrief.points > 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {lastDebrief.points > 0 ? `+${lastDebrief.points}` : lastDebrief.points} PTS
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1 sm:line-clamp-none">
                {lastDebrief.explanation}
              </p>
            </div>
          </div>

          <span
            className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full shrink-0 self-end sm:self-center ${
              lastDebrief.isCorrect
                ? 'bg-emerald-500 text-emerald-950'
                : 'bg-rose-500 text-white'
            }`}
          >
            {lastDebrief.isCorrect ? 'Correct Decision' : 'Security Alert'}
          </span>
        </div>
      )}
    </div>
  );
}

export default WhackAScamHeader;
