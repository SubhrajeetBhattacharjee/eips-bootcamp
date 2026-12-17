'use client';

import React from 'react';
import Link from 'next/link';
import { GameStats, DIFFICULTY_CONFIGS } from './types';
import {
  ShieldCheck,
  ShieldAlert,
  Shield,
  Trophy,
  Zap,
  RotateCcw,
  Sliders,
  ArrowLeft,
  Share2,
  Clock,
  Crosshair,
  CheckCircle2,
  AlertOctagon,
  BookOpen,
  Loader2,
  AlertCircle,
  Coins,
} from 'lucide-react';
import { toast } from 'sonner';

export interface WhackSubmissionState {
  isSubmitting: boolean;
  isSuccess: boolean;
  isNewHighScore?: boolean;
  alreadySubmitted?: boolean;
  coinsEarned?: number;
  newCoinBalance?: number;
  coinMessage?: string;
  dailyCoinsToday?: number;
  dailyCapRemaining?: number;
  error?: string;
  onRetry?: () => void;
}

interface WhackCompletionScreenProps {
  stats: GameStats;
  isGameOver: boolean;
  onPlayAgain: () => void;
  onChangeDifficulty: () => void;
  submissionState?: WhackSubmissionState;
}

export function WhackCompletionScreen({
  stats,
  isGameOver,
  onPlayAgain,
  onChangeDifficulty,
  submissionState,
}: WhackCompletionScreenProps) {
  const config = DIFFICULTY_CONFIGS[stats.difficulty];

  // Derive Security Rank Badge
  let rankTitle = 'Security Pro';
  let rankGrade = 'S';
  let rankColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';

  if (isGameOver) {
    rankTitle = 'Needs Another Try';
    rankGrade = 'F';
    rankColor = 'text-rose-400 bg-rose-500/10 border-rose-500/30';
  } else if (stats.accuracy >= 90 && stats.lives >= 2) {
    rankTitle = 'Security Pro';
    rankGrade = 'S';
    rankColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  } else if (stats.accuracy >= 75) {
    rankTitle = 'Scam Spotter';
    rankGrade = 'A';
    rankColor = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
  } else {
    rankTitle = 'Wallet Protector';
    rankGrade = 'B';
    rankColor = 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30';
  }

  const handleShare = () => {
    const text = `🛡️ I scored ${stats.score} points on ETHShala Whack-a-Scam (${stats.difficulty.toUpperCase()} mode with ${stats.scamsWhacked} scams spotted and ${stats.avgReactionTimeMs}ms reaction time)! Practice Web3 safety at https://ethshala.org`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      toast.success('Score copied to clipboard!');
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in zoom-in-95 duration-400">
      {/* Victory / Defeat Header Card */}
      <div
        className={`relative overflow-hidden rounded-2xl p-6 sm:p-10 bg-card text-center space-y-4 border-2 border-[#111] dark:border-white/20 ${
          isGameOver
            ? 'shadow-[5px_5px_0px_#e11d48]'
            : 'shadow-[5px_5px_0px_#f8bd36]'
        }`}
      >

        {/* Security Grade Emblem */}
        <div className="relative z-10 flex items-center justify-center pt-2">
          <div
            className={`w-18 h-18 rounded-3xl border-2 flex flex-col items-center justify-center shadow-lg ${rankColor}`}
          >
            <span className="text-3xl font-black font-mono leading-none">
              {rankGrade}
            </span>
            <span className="text-[9px] font-black uppercase tracking-wider mt-0.5">
              RANK
            </span>
          </div>
        </div>

        <div className="relative z-10 space-y-1">
          <span
            className={`text-[11px] font-black uppercase tracking-widest ${
              isGameOver ? 'text-rose-400' : 'text-amber-400'
            }`}
          >
            {rankTitle}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
            {isGameOver ? 'Out of Shields!' : 'Round Complete!'}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
            {isGameOver
              ? 'A few scams slipped past or safe links got clicked. Check the quick notes below and give it another shot!'
              : `Nice work! You protected your wallet through the whole round on ${stats.difficulty} mode.`}
          </p>
        </div>

        {/* Final Score Counter */}
        <div className="relative z-10 pt-2 pb-1 space-y-2">
          <div className="inline-flex flex-col items-center px-8 py-3.5 rounded-2xl bg-card/90 border border-border shadow-inner">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              Final Defense Score
            </span>
            <span className="text-4xl sm:text-5xl font-black text-amber-400 font-mono tracking-tight drop-shadow-xs">
              {stats.score.toLocaleString()}
            </span>
          </div>

          {/* Submission Status Pill */}
          {submissionState && (
            <div className="flex flex-col items-center justify-center gap-2">
              {submissionState.isSubmitting ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/80 text-[10px] font-mono text-muted-foreground border border-border">
                  <Loader2 size={11} className="animate-spin text-amber-500" />
                  <span>Saving your score and adding coins...</span>
                </div>
              ) : submissionState.isSuccess ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                    <CheckCircle2 size={12} />
                    <span>Score Saved</span>
                    {submissionState.isNewHighScore && (
                      <span className="ml-1 px-1.5 py-0.2 rounded bg-amber-500 text-amber-950 font-black text-[9px] uppercase tracking-wider">
                        New High Score!
                      </span>
                    )}
                  </div>

                  {/* Coins Earned Banner */}
                  {submissionState.coinsEarned !== undefined && (
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-linear-to-r from-amber-500/20 via-yellow-500/15 to-amber-500/20 border border-amber-500/40 shadow-lg animate-in fade-in zoom-in-95 duration-500">
                      <div className="w-7 h-7 rounded-full bg-amber-500/30 text-amber-400 flex items-center justify-center shadow-xs">
                        <Coins size={16} className="animate-bounce" />
                      </div>
                      <div className="text-left">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm sm:text-base font-black text-amber-400 font-mono tracking-tight">
                            {submissionState.coinsEarned > 0 ? `+${submissionState.coinsEarned} ESHC` : '0 ESHC'}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            {submissionState.coinsEarned > 0 ? 'Reward Credited' : 'Daily Cap Reached'}
                          </span>
                        </div>
                        {submissionState.newCoinBalance !== undefined && (
                          <div className="text-[10px] text-muted-foreground font-mono">
                            Balance: <strong className="text-foreground">{submissionState.newCoinBalance.toLocaleString()} ESHC</strong>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {submissionState.alreadySubmitted && (
                    <span className="text-[10px] text-muted-foreground font-mono">
                      (Score already verified for this round)
                    </span>
                  )}
                </div>
              ) : submissionState.error ? (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 text-[10px] font-bold border border-rose-500/30">
                  <AlertCircle size={12} />
                  <span>Sync Failed: {submissionState.error}</span>
                  {submissionState.onRetry && (
                    <button
                      type="button"
                      onClick={submissionState.onRetry}
                      className="ml-1 px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-black text-[9px] uppercase tracking-wider cursor-pointer"
                    >
                      Retry
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Telemetry Stats Grid */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 text-xs">
          <div className="p-3 rounded-2xl bg-card/70 border border-border/80">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">
              Scams Caught
            </span>
            <span className="text-base font-black text-emerald-400 font-mono">
              {stats.scamsWhacked} Scams
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-card/70 border border-border/80">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">
              Avg Reaction Speed
            </span>
            <span className="text-base font-black text-foreground font-mono">
              {stats.avgReactionTimeMs > 0 ? `${stats.avgReactionTimeMs} ms` : '--'}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-card/70 border border-border/80">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">
              Defense Accuracy
            </span>
            <span className="text-base font-black text-amber-400 font-mono">
              {stats.accuracy}%
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-card/70 border border-border/80">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">
              Best Streak
            </span>
            <span className="text-base font-black text-cyan-400 font-mono">
              {stats.maxStreak > 0 ? `${stats.maxStreak}x Combo` : '1x'}
            </span>
          </div>
        </div>

        {/* Breakdown of Errors */}
        <div className="relative z-10 flex items-center justify-center gap-4 pt-1 text-[11px] font-mono text-muted-foreground">
          <span>Missed Scams: <strong className="text-rose-400">{stats.scamsMissed}</strong></span>
          <span>&middot;</span>
          <span>Safe Links Clicked: <strong className="text-rose-400">{stats.incorrectClicks}</strong></span>
          <span>&middot;</span>
          <span>Safe Links Left Alone: <strong className="text-emerald-400">{stats.legitIgnored}</strong></span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 py-3 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-900/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <RotateCcw size={14} />
          <span>Play Again</span>
        </button>

        <button
          type="button"
          onClick={onChangeDifficulty}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-card hover:bg-accent border border-border text-foreground font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs"
        >
          <Sliders size={14} />
          <span>Change Tier</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-2xl bg-card hover:bg-accent border border-border text-muted-foreground hover:text-foreground text-xs font-semibold transition-all cursor-pointer shadow-xs"
          title="Share Score"
        >
          <Share2 size={14} />
          <span className="hidden sm:inline">Share</span>
        </button>

        <Link
          href="/dashboard/arcade"
          className="inline-flex items-center justify-center gap-1.5 py-3 px-5 rounded-2xl bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground text-xs font-bold transition-all cursor-pointer border border-border/60"
        >
          <ArrowLeft size={14} />
          <span>Arcade Hub</span>
        </Link>
      </div>

      {/* Educational Threat Dossier */}
      {stats.encounteredThreats.length > 0 && (
        <div className="rounded-3xl bg-card border border-border p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-border/60">
            <BookOpen size={18} className="text-amber-500" />
            <h3 className="text-base font-black text-foreground tracking-tight">
              What You Spotted &amp; Quick Safety Tips
            </h3>
          </div>

          <div className="space-y-3 pt-1">
            {stats.encounteredThreats.map((threat, idx) => (
              <div
                key={threat.id || idx}
                className="p-4 rounded-2xl bg-muted/40 border border-border/60 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-foreground">{threat.title}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 font-bold border border-rose-500/25">
                      {threat.category}
                    </span>
                  </div>
                  <span className="text-[10px] font-black uppercase text-rose-400">
                    {threat.dangerLevel || 'SCAM'}
                  </span>
                </div>

                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">Why this is dangerous: </strong>
                  {threat.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default WhackCompletionScreen;
