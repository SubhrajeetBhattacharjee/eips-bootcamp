'use client';

import React from 'react';
import Link from 'next/link';
import { GameStats, DIFFICULTY_CONFIGS } from './types';
import { MemoryCard as MemoryCardType } from './types';
import {
  Trophy,
  Star,
  Clock,
  Sparkles,
  RotateCcw,
  Sliders,
  ArrowLeft,
  CheckCircle2,
  BookOpen,
  Share2,
  Loader2,
  AlertCircle,
  Coins,
} from 'lucide-react';
import { toast } from 'sonner';

export interface SubmissionState {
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

interface CompletionScreenProps {
  stats: GameStats;
  cards: MemoryCardType[];
  onPlayAgain: () => void;
  onChangeDifficulty: () => void;
  submissionState?: SubmissionState;
}

export function CompletionScreen({
  stats,
  cards,
  onPlayAgain,
  onChangeDifficulty,
  submissionState,
}: CompletionScreenProps) {
  const config = DIFFICULTY_CONFIGS[stats.difficulty];

  // Calculate Stars (1 to 3 stars based on moves and time)
  let stars = 1;
  const isFast = stats.timeElapsed <= config.targetSeconds;
  const isAccurate = stats.moves <= stats.totalPairs * 2;
  if (isFast && isAccurate) stars = 3;
  else if (isFast || isAccurate) stars = 2;

  // Extract unique matched pairs for the educational review list
  const seenPairIds = new Set<string>();
  const reviewedPairs: { concept: string; definition: string; explanation: string; category: string }[] = [];

  cards.forEach((card) => {
    if (!seenPairIds.has(card.pairId)) {
      seenPairIds.add(card.pairId);
      const partner = cards.find((c) => c.pairId === card.pairId && c.instanceId !== card.instanceId);
      if (partner) {
        reviewedPairs.push({
          concept: card.role === 'concept' ? card.text : partner.text,
          definition: card.role === 'definition' ? card.text : partner.text,
          explanation: card.explanation,
          category: card.category,
        });
      }
    }
  });

  const handleShare = () => {
    const text = `🧠 I scored ${stats.score} points on ETHShala Protocol Memory (${stats.difficulty.toUpperCase()} mode in ${stats.timeElapsed}s)! Play educational Web3 games at https://ethshala.org`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      toast.success('Score copied to clipboard!');
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in zoom-in-95 duration-400">
      {/* Victory Header Card */}
      <div className="relative overflow-hidden rounded-2xl bg-card border-2 border-[#111] dark:border-white/20 p-6 sm:p-10 shadow-[5px_5px_0px_#0e7955] text-center space-y-4">

        {/* Star Rating Badge */}
        <div className="relative z-10 flex items-center justify-center gap-2 pt-2">
          {[1, 2, 3].map((starIndex) => (
            <div
              key={starIndex}
              className={`transition-all duration-500 transform ${
                starIndex <= stars
                  ? 'text-amber-400 scale-110 drop-shadow-[0_0_12px_rgba(245,158,11,0.6)]'
                  : 'text-muted/40 scale-90'
              }`}
            >
              <Star
                size={34}
                className={starIndex <= stars ? 'fill-amber-400' : 'fill-none'}
              />
            </div>
          ))}
        </div>

        <div className="relative z-10 space-y-1">
          <span className="text-[11px] font-black uppercase tracking-widest text-emerald-400">
            {stars === 3 ? 'Spotless Round!' : stars === 2 ? 'Great Memory & Speed!' : 'Round Complete'}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
            All Pairs Matched!
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
            Nice job! You matched all {stats.totalPairs} Ethereum concepts on{' '}
            <strong className="text-emerald-400 capitalize">{stats.difficulty}</strong> mode.
          </p>
        </div>

        {/* Big Score Counter */}
        <div className="relative z-10 pt-2 pb-1 space-y-2">
          <div className="inline-flex flex-col items-center px-8 py-3.5 rounded-2xl bg-card/90 border border-emerald-500/40 shadow-inner">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              Final Arcade Score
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
                  <Loader2 size={11} className="animate-spin text-emerald-500" />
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
              Time Taken
            </span>
            <span className="text-base font-black text-foreground font-mono">
              {formatTime(stats.timeElapsed)}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-card/70 border border-border/80">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">
              Total Moves
            </span>
            <span className="text-base font-black text-foreground font-mono">
              {stats.moves} Flips
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-card/70 border border-border/80">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">
              Accuracy
            </span>
            <span className="text-base font-black text-emerald-400 font-mono">
              {stats.accuracy}%
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-card/70 border border-border/80">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">
              Best Combo
            </span>
            <span className="text-base font-black text-amber-400 font-mono">
              {stats.maxCombo > 0 ? `${stats.maxCombo}x Streak` : '1x'}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 py-3 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-900/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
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
          <span>Change Difficulty</span>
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

      {/* Educational Review: Concepts Mastered */}
      <div className="rounded-3xl bg-card border border-border p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-border/60">
          <BookOpen size={18} className="text-emerald-500" />
          <h3 className="text-base font-black text-foreground tracking-tight">
            Web3 Concepts Mastered in This Round
          </h3>
        </div>

        <div className="space-y-2.5 pt-1">
          {reviewedPairs.map((pair, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-2xl bg-muted/40 border border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-black text-foreground">{pair.concept}</span>
                  <span className="text-muted-foreground font-mono">&harr;</span>
                  <span className="font-bold text-amber-500">{pair.definition}</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {pair.explanation}
                </p>
              </div>

              <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border self-start sm:self-center shrink-0">
                {pair.category}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CompletionScreen;
