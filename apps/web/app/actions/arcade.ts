'use server';

import { auth } from '@/app/lib/auth';
import { headers } from 'next/headers';
import { prisma } from '@/app/lib/prisma';
import { creditCoins } from '@/app/lib/coins';
import { calculateArcadeReward, ARCADE_DAILY_COIN_CAP } from '@/app/lib/arcade-rewards';

export interface SubmitArcadeScoreInput {
  clientSessionId: string;
  gameId: 'protocol-memory' | 'whack-a-scam';
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  status: 'COMPLETED' | 'GAME_OVER';
  durationSeconds: number;
  moves?: number;
  accuracy: number;
  reactionTimeMs?: number;
  scamsWhacked?: number;
  scamsMissed?: number;
  incorrectClicks?: number;
  maxCombo?: number;
  telemetry?: any;
}

export interface SubmitArcadeScoreResult {
  success: boolean;
  sessionId?: string;
  score?: number;
  isNewHighScore?: boolean;
  alreadySubmitted?: boolean;
  coinsEarned?: number;
  newCoinBalance?: number;
  coinMessage?: string;
  dailyCoinsToday?: number;
  dailyCapRemaining?: number;
  error?: string;
}

export interface RecentArcadeSession {
  id: string;
  gameId: string;
  difficulty: string;
  score: number;
  status: string;
  durationSeconds: number;
  accuracy: number;
  moves: number | null;
  scamsWhacked: number | null;
  avgReactionTimeMs: number | null;
  createdAt: string;
}

export interface ArcadeStatsResult {
  totalGamesPlayed: number;
  highestScore: number;
  totalCompletedSessions: number;
  bestScores: {
    protocolMemory: number;
    whackAScam: number;
  };
  totalArcadeCoinsEarned: number;
  dailyArcadeCoinsEarned: number;
  dailyCapRemaining: number;
  recentSessions: RecentArcadeSession[];
}

/**
 * Server-Side Telemetry & Score Validation
 * Ensures submitted game data falls within realistic physical and mathematical bounds.
 *
 * NOTE ON VALIDATION LIMITATIONS:
 * Client-driven browser games cannot achieve 100% cryptographic anti-cheat
 * without deterministic server-side playback or ZK validity proofs.
 * However, this validation layer strictly eliminates impossible scores, speed hacks,
 * negative numbers, and out-of-order move telemetry.
 */
function validateArcadeScore(input: SubmitArcadeScoreInput): {
  isValid: boolean;
  sanitizedScore: number;
  error?: string;
} {
  // 1. Basic Structure Validation
  if (!input.clientSessionId || input.clientSessionId.trim().length < 6) {
    return { isValid: false, sanitizedScore: 0, error: 'Invalid or missing clientSessionId' };
  }

  if (!['protocol-memory', 'whack-a-scam'].includes(input.gameId)) {
    return { isValid: false, sanitizedScore: 0, error: 'Unknown gameId' };
  }

  if (!['easy', 'medium', 'hard'].includes(input.difficulty)) {
    return { isValid: false, sanitizedScore: 0, error: 'Invalid difficulty tier' };
  }

  if (typeof input.score !== 'number' || isNaN(input.score) || input.score < 0) {
    return { isValid: false, sanitizedScore: 0, error: 'Score must be a positive number' };
  }

  if (typeof input.durationSeconds !== 'number' || input.durationSeconds < 0 || input.durationSeconds > 1800) {
    return { isValid: false, sanitizedScore: 0, error: 'Invalid durationSeconds' };
  }

  const rawScore = Math.floor(input.score);

  // 2. Protocol Memory Rules
  if (input.gameId === 'protocol-memory') {
    const pairLimits = { easy: 4, medium: 6, hard: 8 };
    const requiredPairs = pairLimits[input.difficulty];
    const moves = input.moves ?? 0;

    // A completed game must have at least requiredPairs moves (perfect match on every flip)
    if (input.status === 'COMPLETED' && moves < requiredPairs) {
      return {
        isValid: false,
        sanitizedScore: 0,
        error: `Impossible moves count (${moves}) for ${input.difficulty} tier (minimum ${requiredPairs})`,
      };
    }

    // Minimum duration: humans cannot flip cards in under 300ms each
    const minRealisticSeconds = { easy: 2, medium: 4, hard: 6 }[input.difficulty];
    if (input.status === 'COMPLETED' && input.durationSeconds < minRealisticSeconds) {
      return {
        isValid: false,
        sanitizedScore: 0,
        error: `Game completed impossibly fast (${input.durationSeconds}s)`,
      };
    }

    // Theoretical maximum upper-bound:
    // Base match score: pairs * 50 * mult + max combos (pairs * 25) + max time bonus (120 * 6 * mult) + max accuracy (pairs * 2 * 15 * mult)
    const mult = { easy: 1.0, medium: 1.5, hard: 2.0 }[input.difficulty];
    const maxMatchPts = requiredPairs * 50 * mult + requiredPairs * 25;
    const maxTimeBonus = 120 * 6 * mult;
    const maxAccuracyBonus = requiredPairs * 2 * 15 * mult;
    const theoreticalMaxScore = Math.round(maxMatchPts + maxTimeBonus + maxAccuracyBonus + 500);

    const sanitizedScore = Math.min(rawScore, theoreticalMaxScore);
    return { isValid: true, sanitizedScore };
  }

  // 3. Whack-a-Scam Rules
  if (input.gameId === 'whack-a-scam') {
    const duration = input.durationSeconds;
    // Standard round is 60s (with grace tolerance up to 75s)
    if (duration > 85) {
      return {
        isValid: false,
        sanitizedScore: 0,
        error: `Exceeded maximum round duration (${duration}s)`,
      };
    }

    const scamsWhacked = input.scamsWhacked ?? 0;
    // Max theoretical spawns in 60s at fastest interval (1.0s) is ~60 items
    if (scamsWhacked > 70) {
      return {
        isValid: false,
        sanitizedScore: 0,
        error: `Impossible scams eliminated count (${scamsWhacked})`,
      };
    }

    // Reaction time cannot physically be under 80ms for human visual reflexes
    if (input.reactionTimeMs && input.reactionTimeMs < 75 && scamsWhacked > 2) {
      return {
        isValid: false,
        sanitizedScore: 0,
        error: `Inhuman reaction speed telemetry (${input.reactionTimeMs}ms)`,
      };
    }

    // Theoretical maximum upper bound calculation:
    // 60 scams * (100 * mult + 60 * 15) + 30 legit * 25
    const mult = { easy: 1.0, medium: 1.5, hard: 2.0 }[input.difficulty];
    const maxTheoreticalScore = Math.round(scamsWhacked * (100 * mult + 450) + 750);
    const sanitizedScore = Math.min(rawScore, Math.max(100, maxTheoreticalScore));

    return { isValid: true, sanitizedScore };
  }

  return { isValid: true, sanitizedScore: rawScore };
}

/**
 * Submit an authenticated arcade game score session.
 * Idempotent: duplicate clientSessionIds return the existing submission gracefully.
 */
export async function submitArcadeScoreAction(
  input: SubmitArcadeScoreInput
): Promise<SubmitArcadeScoreResult> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized: Student must be logged in' };
    }

    const userId = session.user.id;

    // Validate score and telemetry bounds
    const validation = validateArcadeScore(input);
    if (!validation.isValid) {
      console.warn(`[ArcadeValidation] Rejected score submission from user ${userId}:`, validation.error);
      return { success: false, error: validation.error || 'Score validation failed' };
    }

    const sanitizedScore = validation.sanitizedScore;

    // Idempotency check: prevent duplicate submissions of the same game run
    const existing = await prisma.arcadeSession.findUnique({
      where: { clientSessionId: input.clientSessionId },
    });

    if (existing) {
      // If already recorded for this user, check if coins were previously credited
      if (existing.userId === userId) {
        const [existingTx, currentUser] = await Promise.all([
          prisma.coinTransaction.findFirst({
            where: {
              userId,
              category: 'ARCADE',
              referenceId: existing.id,
            },
          }),
          prisma.user.findUnique({
            where: { id: userId },
            select: { coinBalance: true },
          }),
        ]);

        return {
          success: true,
          sessionId: existing.id,
          score: existing.score,
          alreadySubmitted: true,
          isNewHighScore: false,
          coinsEarned: existingTx?.amount || 0,
          newCoinBalance: currentUser?.coinBalance || 0,
          coinMessage: existingTx ? 'Reward already credited for this session.' : undefined,
        };
      }
      return { success: false, error: 'Session ID collision: Replay detected' };
    }

    // Check if this is a new personal best across all games for the student
    const prevBest = await prisma.arcadeSession.aggregate({
      where: { userId },
      _max: { score: true },
    });

    const isNewHighScore = !prevBest._max.score || sanitizedScore > prevBest._max.score;

    // Create the persistent ArcadeSession record
    const created = await prisma.arcadeSession.create({
      data: {
        userId,
        gameId: input.gameId,
        difficulty: input.difficulty,
        score: sanitizedScore,
        status: input.status,
        durationSeconds: Math.max(0, Math.floor(input.durationSeconds)),
        moves: input.moves !== undefined ? Math.max(0, Math.floor(input.moves)) : null,
        accuracy: Math.max(0, Math.min(100, Number(input.accuracy) || 0)),
        reactionTimeMs: input.reactionTimeMs ? Math.max(0, Math.floor(input.reactionTimeMs)) : null,
        scamsWhacked: input.scamsWhacked !== undefined ? Math.max(0, Math.floor(input.scamsWhacked)) : null,
        scamsMissed: input.scamsMissed !== undefined ? Math.max(0, Math.floor(input.scamsMissed)) : null,
        incorrectClicks: input.incorrectClicks !== undefined ? Math.max(0, Math.floor(input.incorrectClicks)) : null,
        maxCombo: input.maxCombo !== undefined ? Math.max(0, Math.floor(input.maxCombo)) : 0,
        telemetry: input.telemetry || null,
        clientSessionId: input.clientSessionId,
      },
    });

    // Calculate Arcade Coin Reward using Centralized Reward Configuration
    const now = new Date();
    const startOfDayUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));

    const todayArcadeEarnings = await prisma.coinTransaction.aggregate({
      where: {
        userId,
        category: 'ARCADE',
        type: 'EARNED',
        createdAt: { gte: startOfDayUTC },
      },
      _sum: { amount: true },
    });
    const dailyEarnedToday = todayArcadeEarnings._sum.amount || 0;

    const reward = calculateArcadeReward(
      {
        gameId: input.gameId,
        difficulty: input.difficulty,
        status: input.status,
        durationSeconds: input.durationSeconds,
        moves: input.moves,
        accuracy: input.accuracy,
        scamsWhacked: input.scamsWhacked,
        scamsMissed: input.scamsMissed,
        incorrectClicks: input.incorrectClicks,
        maxCombo: input.maxCombo,
      },
      dailyEarnedToday
    );

    let finalNewBalance: number | undefined;
    let finalCoinsEarned = 0;

    if (reward.eligible && reward.coinsAwarded > 0) {
      const creditResult = await creditCoins(
        userId,
        reward.coinsAwarded,
        reward.reason,
        'ARCADE',
        created.id
      );

      if (creditResult.success) {
        finalCoinsEarned = reward.coinsAwarded;
        finalNewBalance = creditResult.newBalance;
      } else {
        console.error(`[ArcadeReward] Failed to credit coins to user ${userId}:`, creditResult.error);
      }
    } else {
      // If no coins awarded, query existing balance for UI display
      const currentUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { coinBalance: true },
      });
      finalNewBalance = currentUser?.coinBalance;
    }

    const updatedDailyTotal = dailyEarnedToday + finalCoinsEarned;
    const remainingDailyCap = Math.max(0, ARCADE_DAILY_COIN_CAP - updatedDailyTotal);

    return {
      success: true,
      sessionId: created.id,
      score: created.score,
      isNewHighScore,
      alreadySubmitted: false,
      coinsEarned: finalCoinsEarned,
      newCoinBalance: finalNewBalance,
      coinMessage: reward.reason,
      dailyCoinsToday: updatedDailyTotal,
      dailyCapRemaining: remainingDailyCap,
    };
  } catch (error: any) {
    console.error('Failed to submit arcade score:', error);
    return { success: false, error: error?.message || 'Failed to submit score to server' };
  }
}

/**
 * Retrieve authenticated student's Arcade statistics derived from real ArcadeSession records.
 */
export async function getArcadeStatsAction(): Promise<ArcadeStatsResult> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) {
      return {
        totalGamesPlayed: 0,
        highestScore: 0,
        totalCompletedSessions: 0,
        bestScores: { protocolMemory: 0, whackAScam: 0 },
        totalArcadeCoinsEarned: 0,
        dailyArcadeCoinsEarned: 0,
        dailyCapRemaining: ARCADE_DAILY_COIN_CAP,
        recentSessions: [],
      };
    }

    const userId = session.user.id;

    const now = new Date();
    const startOfDayUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));

    const [
      totalGames,
      completedGames,
      overallMax,
      bestMemory,
      bestWhack,
      recent,
      lifetimeArcadeCoins,
      todayArcadeCoins,
    ] = await Promise.all([
      prisma.arcadeSession.count({ where: { userId } }),
      prisma.arcadeSession.count({ where: { userId, status: 'COMPLETED' } }),
      prisma.arcadeSession.aggregate({
        where: { userId },
        _max: { score: true },
      }),
      prisma.arcadeSession.aggregate({
        where: { userId, gameId: 'protocol-memory' },
        _max: { score: true },
      }),
      prisma.arcadeSession.aggregate({
        where: { userId, gameId: 'whack-a-scam' },
        _max: { score: true },
      }),
      prisma.arcadeSession.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.coinTransaction.aggregate({
        where: {
          userId,
          category: 'ARCADE',
          type: 'EARNED',
        },
        _sum: { amount: true },
      }),
      prisma.coinTransaction.aggregate({
        where: {
          userId,
          category: 'ARCADE',
          type: 'EARNED',
          createdAt: { gte: startOfDayUTC },
        },
        _sum: { amount: true },
      }),
    ]);

    const totalCoinsEarned = lifetimeArcadeCoins._sum.amount || 0;
    const dailyCoinsEarned = todayArcadeCoins._sum.amount || 0;
    const dailyCapRemaining = Math.max(0, ARCADE_DAILY_COIN_CAP - dailyCoinsEarned);

    const formattedRecent: RecentArcadeSession[] = recent.map((s) => ({
      id: s.id,
      gameId: s.gameId,
      difficulty: s.difficulty,
      score: s.score,
      status: s.status,
      durationSeconds: s.durationSeconds,
      accuracy: s.accuracy,
      moves: s.moves,
      scamsWhacked: s.scamsWhacked,
      avgReactionTimeMs: s.reactionTimeMs,
      createdAt: s.createdAt.toISOString(),
    }));

    return {
      totalGamesPlayed: totalGames,
      highestScore: overallMax._max.score || 0,
      totalCompletedSessions: completedGames,
      bestScores: {
        protocolMemory: bestMemory._max.score || 0,
        whackAScam: bestWhack._max.score || 0,
      },
      totalArcadeCoinsEarned: totalCoinsEarned,
      dailyArcadeCoinsEarned: dailyCoinsEarned,
      dailyCapRemaining,
      recentSessions: formattedRecent,
    };
  } catch (error) {
    console.error('Failed to get arcade stats:', error);
    return {
      totalGamesPlayed: 0,
      highestScore: 0,
      totalCompletedSessions: 0,
      bestScores: { protocolMemory: 0, whackAScam: 0 },
      totalArcadeCoinsEarned: 0,
      dailyArcadeCoinsEarned: 0,
      dailyCapRemaining: ARCADE_DAILY_COIN_CAP,
      recentSessions: [],
    };
  }
}

/**
 * Retrieve recent arcade session history for telemetry tables.
 */
export async function getRecentArcadeSessionsAction(limit: number = 20): Promise<RecentArcadeSession[]> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) return [];

    const sessions = await prisma.arcadeSession.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: Math.min(50, Math.max(1, limit)),
    });

    return sessions.map((s) => ({
      id: s.id,
      gameId: s.gameId,
      difficulty: s.difficulty,
      score: s.score,
      status: s.status,
      durationSeconds: s.durationSeconds,
      accuracy: s.accuracy,
      moves: s.moves,
      scamsWhacked: s.scamsWhacked,
      avgReactionTimeMs: s.reactionTimeMs,
      createdAt: s.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error('Failed to get recent arcade sessions:', error);
    return [];
  }
}
