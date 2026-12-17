'use client';

import React from 'react';
import { Difficulty, DIFFICULTY_CONFIGS } from './types';
import { Play, Sparkles, Brain, Clock, Trophy, ShieldCheck, ArrowRight } from 'lucide-react';

interface DifficultySelectorProps {
  currentDifficulty: Difficulty;
  onSelectDifficulty: (difficulty: Difficulty) => void;
  onStartGame: () => void;
}

export function DifficultySelector({
  currentDifficulty,
  onSelectDifficulty,
  onStartGame,
}: DifficultySelectorProps) {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Instructions Card */}
      <div className="rounded-3xl bg-card border border-border p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold">
            <Brain size={22} />
          </div>
          <div>
            <h2 className="text-xl font-black text-foreground tracking-tight">
              Protocol Memory Instructions
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Flip cards, connect matching Ethereum concepts, and beat the clock
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
          <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/60 space-y-1">
            <span className="font-bold text-foreground flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs flex items-center justify-center font-bold">1</span>
              <span>Flip Two Cards</span>
            </span>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Click any face-down card to reveal a Web3 term or its core definition.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/60 space-y-1">
            <span className="font-bold text-foreground flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 text-xs flex items-center justify-center font-bold">2</span>
              <span>Match Pairs</span>
            </span>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Match terms to their meanings (e.g. <em>Smart Contract</em> &harr; <em>Self-executing Code</em>).
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/60 space-y-1">
            <span className="font-bold text-foreground flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 text-xs flex items-center justify-center font-bold">3</span>
              <span>Earn Combos</span>
            </span>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Consecutive matches yield combo score multipliers and time bonuses.
            </p>
          </div>
        </div>
      </div>

      {/* Difficulty Tier Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider text-muted-foreground">
            Select Difficulty Tier
          </h3>
          <span className="text-xs text-emerald-500 font-bold">
            Higher tier = higher score multiplier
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
                    ? 'bg-card border-emerald-500 shadow-[0_0_24px_rgba(16,185,129,0.2)] ring-1 ring-emerald-500/50 scale-[1.02]'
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
                          ? 'bg-emerald-500 text-emerald-950 border-emerald-400'
                          : 'bg-muted text-muted-foreground border-border'
                      }`}
                    >
                      {conf.multiplier}x Multiplier
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {conf.description}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-border/50 text-xs font-mono">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Target Time:</span>
                    <span className="text-foreground font-bold">{conf.targetSeconds}s</span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Base Points:</span>
                    <span className="text-amber-500 font-bold">+{conf.basePoints} PTS</span>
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
          className="w-full sm:w-auto min-w-[280px] py-4 px-8 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-900/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Play size={16} className="fill-current" />
          <span>Start {DIFFICULTY_CONFIGS[currentDifficulty].label} Challenge</span>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default DifficultySelector;
