'use client';

import React from 'react';
import { Difficulty, DIFFICULTY_CONFIGS } from './types';
import { ShieldAlert, ShieldCheck, Play, ArrowRight, Zap, AlertTriangle, Eye } from 'lucide-react';

interface WhackDifficultySelectorProps {
  currentDifficulty: Difficulty;
  onSelectDifficulty: (difficulty: Difficulty) => void;
  onStartGame: () => void;
}

export function WhackDifficultySelector({
  currentDifficulty,
  onSelectDifficulty,
  onStartGame,
}: WhackDifficultySelectorProps) {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Cybersecurity Mission Briefing Card */}
      <div className="rounded-3xl bg-card border border-border p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center font-bold">
            <ShieldAlert size={22} />
          </div>
          <div>
            <h2 className="text-xl font-black text-foreground tracking-tight">
              How to Play Whack-a-Scam
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Quick reflexes meet Web3 security: catch the scams and leave safe links alone
            </p>
          </div>
        </div>

        {/* Threat vs Safe Comparison Rule Guide */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-xs">
          {/* Rule 1: Scams */}
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-2">
            <div className="flex items-center gap-2 font-black text-rose-500 uppercase tracking-wider text-[11px]">
              <AlertTriangle size={15} />
              <span>Target: SCAMS (CLICK / WHACK)</span>
            </div>
            <p className="text-muted-foreground text-[11px] leading-relaxed">
              Whack phishing airdrop sites, seed phrase forms, honeypot tokens, and infinite transfer approvals before their countdown expires.
            </p>
            <div className="text-[10px] font-mono text-rose-400 font-bold bg-rose-950/60 p-2 rounded-xl border border-rose-500/20">
              Reward: +100 PTS + Streak Multiplier
            </div>
          </div>

          {/* Rule 2: Legitimate */}
          <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 space-y-2">
            <div className="flex items-center gap-2 font-black text-cyan-400 uppercase tracking-wider text-[11px]">
              <ShieldCheck size={15} />
              <span>DO NOT CLICK: LEGITIMATE (LET PASS)</span>
            </div>
            <p className="text-muted-foreground text-[11px] leading-relaxed">
              Do NOT click official documentation (ethereum.org), exact amount swaps, hardware confirmations, or verified explorers. Let them pass safely!
            </p>
            <div className="text-[10px] font-mono text-cyan-300 font-bold bg-cyan-950/60 p-2 rounded-xl border border-cyan-500/20">
              Friendly Fire Penalty: -50 PTS &amp; -1 Shield
            </div>
          </div>
        </div>
      </div>

      {/* Difficulty Selection Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider text-muted-foreground">
            Select Defense Tier
          </h3>
          <span className="text-xs text-amber-500 font-bold">
            Faster speed = higher score rewards
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {difficulties.map((diff) => {
            const conf = DIFFICULTY_CONFIGS[diff];
            const isSelected = currentDifficulty === diff;

            return (
              <button
                key={diff}
                type="button"
                onClick={() => onSelectDifficulty(diff)}
                className={`p-5 rounded-3xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-4 ${
                  isSelected
                    ? 'bg-card border-amber-500 shadow-[0_0_24px_rgba(245,158,11,0.2)] ring-1 ring-amber-500/50 scale-[1.02]'
                    : 'bg-card/70 border-border hover:border-border/80 hover:bg-card'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black text-foreground capitalize">
                      {conf.label}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                        isSelected
                          ? 'bg-amber-500 text-amber-950 border-amber-400'
                          : 'bg-muted text-muted-foreground border-border'
                      }`}
                    >
                      {conf.scoreMultiplier}x Score
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {conf.description}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-border/50 text-xs font-mono">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Reaction Window:</span>
                    <span className="text-foreground font-bold">
                      {(conf.reactionWindowMs / 1000).toFixed(1)}s
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Spawn Interval:</span>
                    <span className="text-amber-500 font-bold">
                      {(conf.spawnIntervalMs / 1000).toFixed(1)}s
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Start Game CTA */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
        <button
          type="button"
          onClick={onStartGame}
          className="w-full sm:w-auto min-w-[280px] py-4 px-8 rounded-2xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-lg shadow-amber-900/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Play size={16} className="fill-current" />
          <span>Engage {DIFFICULTY_CONFIGS[currentDifficulty].label} Defense</span>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default WhackDifficultySelector;
