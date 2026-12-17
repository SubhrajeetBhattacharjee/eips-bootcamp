'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from '@/app/lib/auth-client';
import { DashboardShell } from '@/app/components/dashboard/DashboardShell';
import LoadingScreen from '@/app/components/ui/LoadingScreen';
import { useWhackAScam } from '@/app/components/arcade/whack-a-scam/useWhackAScam';
import { WhackNode } from '@/app/components/arcade/whack-a-scam/WhackNode';
import { WhackAScamHeader } from '@/app/components/arcade/whack-a-scam/WhackAScamHeader';
import { WhackDifficultySelector } from '@/app/components/arcade/whack-a-scam/WhackDifficultySelector';
import { WhackCompletionScreen, type WhackSubmissionState } from '@/app/components/arcade/whack-a-scam/WhackCompletionScreen';
import { DIFFICULTY_CONFIGS } from '@/app/components/arcade/whack-a-scam/types';
import { submitArcadeScoreAction } from '@/app/actions/arcade';
import { ShieldAlert, ArrowLeft, Gamepad2, Zap, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function WhackAScamPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isSignedIn = !!session?.user;

  const {
    difficulty,
    status,
    countdown,
    nodes,
    score,
    lives,
    clientSessionId,
    timeRemaining,
    streak,
    lastDebrief,
    stats,
    selectDifficulty,
    startCountdown,
    restartGame,
    whackNode,
  } = useWhackAScam();

  // Submission state tracking
  const [submissionState, setSubmissionState] = useState<WhackSubmissionState>({
    isSubmitting: false,
    isSuccess: false,
  });
  const submittedSessionIdRef = useRef<string | null>(null);

  const handleScoreSubmit = useCallback(async () => {
    if (!clientSessionId) return;
    setSubmissionState({ isSubmitting: true, isSuccess: false });

    try {
      const res = await submitArcadeScoreAction({
        clientSessionId,
        gameId: 'whack-a-scam',
        difficulty,
        score: stats.score,
        status: status === 'game_over' ? 'GAME_OVER' : 'COMPLETED',
        durationSeconds: Math.max(1, 60 - stats.timeRemaining),
        accuracy: stats.accuracy,
        reactionTimeMs: stats.avgReactionTimeMs,
        scamsWhacked: stats.scamsWhacked,
        scamsMissed: stats.scamsMissed,
        incorrectClicks: stats.incorrectClicks,
        maxCombo: stats.maxStreak,
        telemetry: {
          encounteredCount: stats.encounteredThreats.length,
          legitIgnored: stats.legitIgnored,
        },
      });

      if (res.success) {
        submittedSessionIdRef.current = clientSessionId;
        setSubmissionState({
          isSubmitting: false,
          isSuccess: true,
          isNewHighScore: res.isNewHighScore,
          alreadySubmitted: res.alreadySubmitted,
          coinsEarned: res.coinsEarned,
          newCoinBalance: res.newCoinBalance,
          coinMessage: res.coinMessage,
          dailyCoinsToday: res.dailyCoinsToday,
          dailyCapRemaining: res.dailyCapRemaining,
        });
      } else {
        setSubmissionState({
          isSubmitting: false,
          isSuccess: false,
          error: res.error || 'Failed to submit score',
        });
      }
    } catch (err: any) {
      setSubmissionState({
        isSubmitting: false,
        isSuccess: false,
        error: err?.message || 'Network error during submission',
      });
    }
  }, [clientSessionId, difficulty, stats, status]);

  // Trigger submission automatically when game completes or game over
  useEffect(() => {
    const isFinished = status === 'completed' || status === 'game_over';
    if (isFinished && submittedSessionIdRef.current !== clientSessionId) {
      handleScoreSubmit();
    }
  }, [status, clientSessionId, handleScoreSubmit]);

  useEffect(() => {
    if (isPending) return;
    if (!isSignedIn) {
      router.replace('/sign-in');
    }
  }, [isPending, isSignedIn, router]);

  if (isPending) {
    return <LoadingScreen text="Setting up Whack-a-Scam..." />;
  }

  const currentConfig = DIFFICULTY_CONFIGS[difficulty];

  return (
    <DashboardShell>
      <div className="space-y-6 max-w-5xl mx-auto pb-16 font-sans">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground pb-1">
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/arcade"
              className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Arcade Hub</span>
            </Link>
            <span>/</span>
            <span className="text-foreground">Whack-a-Scam</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              Spot Phishing &amp; Unsafe Signatures
            </span>
          </div>
        </div>

        {/* Hero Header (Shown when not in completed / game over state) */}
        {status !== 'completed' && status !== 'game_over' && (
          <div className="relative overflow-hidden rounded-2xl bg-card border-2 border-[#111] dark:border-white/20 p-5 sm:p-7 shadow-[5px_5px_0px_#f8bd36]">

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
                  <ShieldAlert size={13} />
                  <span>Wallet Safety &middot; Spot the Scam</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                  Whack-a-<span className="text-amber-500">Scam</span>
                </h1>

                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Spot shady links, fake airdrops, and risky approvals before time runs out. Let real, safe links pass untouched to keep your wallet shields intact!
                </p>
              </div>

              {status === 'playing' && (
                <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={restartGame}
                    className="px-3.5 py-1.5 rounded-xl bg-muted hover:bg-accent text-foreground text-xs font-bold border border-border transition-colors cursor-pointer"
                  >
                    Abort &amp; Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            STATE 1: IDLE / DIFFICULTY SELECTOR
            ========================================================================= */}
        {status === 'idle' && (
          <WhackDifficultySelector
            currentDifficulty={difficulty}
            onSelectDifficulty={selectDifficulty}
            onStartGame={() => startCountdown(difficulty)}
          />
        )}

        {/* =========================================================================
            STATE 2: 3-2-1 COUNTDOWN
            ========================================================================= */}
        {status === 'countdown' && (
          <div className="min-h-[400px] rounded-2xl bg-card border-2 border-[#111] dark:border-white/20 shadow-[5px_5px_0px_#f8bd36] flex flex-col items-center justify-center space-y-4 p-8 text-center animate-in zoom-in-95 duration-300">
            <span className="text-xs font-black uppercase tracking-widest text-[#d97706] dark:text-[#f8bd36] animate-pulse">
              Get ready! Round starting in
            </span>
            <div className="w-28 h-28 rounded-full bg-[#ffd359] border-4 border-[#111] text-[#111] flex items-center justify-center font-black text-6xl font-mono shadow-md animate-bounce">
              {countdown}
            </div>
            <p className="text-xs text-muted-foreground max-w-xs">
              Whack SCAM targets immediately. Let LEGITIMATE targets pass safely!
            </p>
          </div>
        )}

        {/* =========================================================================
            STATE 3: ACTIVE GAMEPLAY
            ========================================================================= */}
        {status === 'playing' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Live Telemetry Header */}
            <WhackAScamHeader
              score={score}
              lives={lives}
              maxLives={stats.maxLives}
              timeRemaining={timeRemaining}
              scamsWhacked={stats.scamsWhacked}
              streak={streak}
              difficulty={difficulty}
              lastDebrief={lastDebrief}
              onRestart={restartGame}
              onChangeDifficulty={() => selectDifficulty(difficulty)}
            />

            {/* 3x3 Terminal Radar Node Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 max-w-3xl mx-auto">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((slotId) => (
                <WhackNode
                  key={slotId}
                  nodeId={slotId}
                  node={nodes[slotId]}
                  onWhack={whackNode}
                  disabled={lives <= 0}
                />
              ))}
            </div>

            {/* Quick Helper Rules Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-muted-foreground pt-2 border-t border-border/50 gap-2">
              <span className="flex items-center gap-1.5 text-rose-400">
                <AlertTriangle size={13} />
                <span>Whack SCAM threats before timer runs out</span>
              </span>
              <span className="flex items-center gap-1.5 text-cyan-400">
                <ShieldCheck size={13} />
                <span>Do NOT click verified protocols</span>
              </span>
            </div>
          </div>
        )}

        {/* =========================================================================
            STATE 4: GAME OVER OR ROUND COMPLETED
            ========================================================================= */}
        {(status === 'completed' || status === 'game_over') && (
          <WhackCompletionScreen
            stats={stats}
            isGameOver={status === 'game_over'}
            onPlayAgain={restartGame}
            onChangeDifficulty={() => selectDifficulty(difficulty)}
            submissionState={{
              ...submissionState,
              onRetry: submissionState.error ? handleScoreSubmit : undefined,
            }}
          />
        )}
      </div>
    </DashboardShell>
  );
}
