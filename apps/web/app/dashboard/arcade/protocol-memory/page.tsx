'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from '@/app/lib/auth-client';
import { DashboardShell } from '@/app/components/dashboard/DashboardShell';
import LoadingScreen from '@/app/components/ui/LoadingScreen';
import { useProtocolMemory } from '@/app/components/arcade/protocol-memory/useProtocolMemory';
import { MemoryCard } from '@/app/components/arcade/protocol-memory/MemoryCard';
import { MemoryHeader } from '@/app/components/arcade/protocol-memory/MemoryHeader';
import { DifficultySelector } from '@/app/components/arcade/protocol-memory/DifficultySelector';
import { CompletionScreen, type SubmissionState } from '@/app/components/arcade/protocol-memory/CompletionScreen';
import { DIFFICULTY_CONFIGS } from '@/app/components/arcade/protocol-memory/types';
import { submitArcadeScoreAction } from '@/app/actions/arcade';
import { Gamepad2, ArrowLeft, Sparkles, Brain, ShieldCheck } from 'lucide-react';

export default function ProtocolMemoryPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isSignedIn = !!session?.user;

  const {
    difficulty,
    status,
    cards,
    moves,
    matchedPairs,
    totalPairs,
    score,
    timeElapsed,
    clientSessionId,
    isLocked,
    stats,
    lastMatch,
    mismatchTrigger,
    selectDifficulty,
    startGame,
    restartGame,
    flipCard,
  } = useProtocolMemory();

  // Submission state tracking
  const [submissionState, setSubmissionState] = useState<SubmissionState>({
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
        gameId: 'protocol-memory',
        difficulty,
        score: stats.score,
        status: 'COMPLETED',
        durationSeconds: stats.timeElapsed,
        moves: stats.moves,
        accuracy: stats.accuracy,
        maxCombo: stats.maxCombo,
        telemetry: {
          matchedPairs: stats.matchedPairs,
          totalPairs: stats.totalPairs,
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
  }, [clientSessionId, difficulty, stats]);

  // Trigger submission automatically when game completes
  useEffect(() => {
    if (status === 'completed' && submittedSessionIdRef.current !== clientSessionId) {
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
    return <LoadingScreen text="Setting up Protocol Memory..." />;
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
            <span className="text-foreground">Protocol Memory</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              Educational Card Matching
            </span>
          </div>
        </div>

        {/* Hero Header (Shown when not completed, or compact when playing) */}
        {status !== 'completed' && (
          <div className="relative overflow-hidden rounded-2xl bg-card border-2 border-[#111] dark:border-white/20 p-5 sm:p-7 shadow-[5px_5px_0px_#0e7955] dark:shadow-[5px_5px_0px_rgba(97,217,185,0.25)]">

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <Gamepad2 size={13} />
                  <span>Ethereum Architecture &middot; EVM Memory</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                  Protocol <span className="text-emerald-500">Memory</span>
                </h1>

                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Flip cards to match Ethereum concepts with what they actually do. A quick, fun way to sharpen your recall under a timer!
                </p>
              </div>

              {status === 'playing' && (
                <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={restartGame}
                    className="px-3.5 py-1.5 rounded-xl bg-muted hover:bg-accent text-foreground text-xs font-bold border border-border transition-colors cursor-pointer"
                  >
                    Reset Grid
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            STATE 1: IDLE / DIFFICULTY SELECTION
            ========================================================================= */}
        {status === 'idle' && (
          <DifficultySelector
            currentDifficulty={difficulty}
            onSelectDifficulty={selectDifficulty}
            onStartGame={() => startGame(difficulty)}
          />
        )}

        {/* =========================================================================
            STATE 2: ACTIVE GAMEPLAY
            ========================================================================= */}
        {status === 'playing' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Live HUD Telemetry */}
            <MemoryHeader
              score={score}
              moves={moves}
              matchedPairs={matchedPairs}
              totalPairs={totalPairs}
              timeElapsed={timeElapsed}
              difficulty={difficulty}
              combo={stats.consecutiveCombos}
              onRestart={restartGame}
              onChangeDifficulty={() => selectDifficulty(difficulty)}
              lastMatch={lastMatch}
            />

            {/* Interactive Card Grid */}
            <div
              className={`grid gap-3 sm:gap-4 ${currentConfig.gridCols} max-w-4xl mx-auto`}
            >
              {cards.map((card, idx) => (
                <MemoryCard
                  key={card.instanceId}
                  card={card}
                  index={idx}
                  onFlip={flipCard}
                  disabled={isLocked}
                  isMismatched={mismatchTrigger > 0}
                />
              ))}
            </div>

            {/* Quick Helper Footer */}
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-2 border-t border-border/50">
              <span className="flex items-center gap-1.5">
                <Brain size={13} className="text-emerald-500" />
                <span>Match {totalPairs} pairs to complete</span>
              </span>
              <span>Consecutive matches grant multiplier bonuses</span>
            </div>
          </div>
        )}

        {/* =========================================================================
            STATE 3: GAME COMPLETED
            ========================================================================= */}
        {status === 'completed' && (
          <CompletionScreen
            stats={stats}
            cards={cards}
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
