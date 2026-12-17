/**
 * Centralized ETHShala Arcade Reward Configuration & Engine
 * 
 * Determines coin rewards for educational mini-games:
 * - Protocol Memory (EVM Concepts & Standard Matching)
 * - Whack-a-Scam (Cybersecurity Defense & Scam Recognition)
 *
 * Implements strict daily earning caps (500 ESHC/day) and anti-exploit thresholds.
 */

export const ARCADE_DAILY_COIN_CAP = 500;

export interface ArcadeRewardCalculationInput {
  gameId: 'protocol-memory' | 'whack-a-scam';
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'COMPLETED' | 'GAME_OVER';
  durationSeconds: number;
  moves?: number;
  accuracy: number;
  scamsWhacked?: number;
  scamsMissed?: number;
  incorrectClicks?: number;
  maxCombo?: number;
}

export interface ArcadeRewardResult {
  eligible: boolean;
  baseCoins: number;
  bonusCoins: number;
  totalCalculated: number;
  coinsAwarded: number;
  dailyEarnedToday: number;
  dailyCap: number;
  dailyCapReached: boolean;
  reason: string;
}

export const ARCADE_TIER_CONFIG = {
  'protocol-memory': {
    base: {
      easy: 50,
      medium: 75,
      hard: 100,
    },
    bonuses: {
      highAccuracy: 15, // accuracy >= 80%
      comboMaster: 10,   // maxCombo >= 3
    },
  },
  'whack-a-scam': {
    base: {
      easy: 50,
      medium: 75,
      hard: 100,
    },
    consolationBase: 20, // Granted on GAME_OVER if >= 3 scams were neutralized
    bonuses: {
      cyberSentinel: 25, // accuracy >= 90% and no more than 1 mistake
      comboMaster: 10,   // maxCombo >= 4
    },
  },
} as const;

/**
 * Calculate the verified coin reward for an arcade game session.
 */
export function calculateArcadeReward(
  input: ArcadeRewardCalculationInput,
  dailyEarnedToday: number
): ArcadeRewardResult {
  const dailyCap = ARCADE_DAILY_COIN_CAP;
  const currentDaily = Math.max(0, dailyEarnedToday);
  const remainingCap = Math.max(0, dailyCap - currentDaily);

  // 1. Protocol Memory Calculations
  if (input.gameId === 'protocol-memory') {
    // Protocol memory is only eligible on COMPLETED (all pairs resolved)
    if (input.status !== 'COMPLETED') {
      return {
        eligible: false,
        baseCoins: 0,
        bonusCoins: 0,
        totalCalculated: 0,
        coinsAwarded: 0,
        dailyEarnedToday: currentDaily,
        dailyCap,
        dailyCapReached: remainingCap <= 0,
        reason: 'Protocol Memory session was not completed.',
      };
    }

    const config = ARCADE_TIER_CONFIG['protocol-memory'];
    const baseCoins = config.base[input.difficulty] || 50;

    let bonusCoins = 0;
    const bonusReasons: string[] = [];

    // Accuracy bonus: 80% or higher
    if (input.accuracy >= 80) {
      bonusCoins += config.bonuses.highAccuracy;
      bonusReasons.push('High Accuracy (+15)');
    }

    // Combo streak bonus: 3 or more consecutive matches
    if ((input.maxCombo ?? 0) >= 3) {
      bonusCoins += config.bonuses.comboMaster;
      bonusReasons.push('Combo Streak (+10)');
    }

    const totalCalculated = baseCoins + bonusCoins;
    const coinsAwarded = Math.min(totalCalculated, remainingCap);

    let reason = `Protocol Memory (${input.difficulty}): +${baseCoins} ESHC base`;
    if (bonusReasons.length > 0) {
      reason += ` + ${bonusReasons.join(', ')}`;
    }
    if (coinsAwarded < totalCalculated) {
      reason += ` (Capped by daily arcade limit: ${coinsAwarded}/${totalCalculated})`;
    }

    return {
      eligible: true,
      baseCoins,
      bonusCoins,
      totalCalculated,
      coinsAwarded,
      dailyEarnedToday: currentDaily,
      dailyCap,
      dailyCapReached: remainingCap <= coinsAwarded,
      reason,
    };
  }

  // 2. Whack-a-Scam Calculations
  if (input.gameId === 'whack-a-scam') {
    const config = ARCADE_TIER_CONFIG['whack-a-scam'];
    const scamsWhacked = input.scamsWhacked ?? 0;
    const incorrectClicks = input.incorrectClicks ?? 0;

    // Zero-effort rejection: must have whacked at least 3 scams to receive any reward
    if (scamsWhacked < 3) {
      return {
        eligible: false,
        baseCoins: 0,
        bonusCoins: 0,
        totalCalculated: 0,
        coinsAwarded: 0,
        dailyEarnedToday: currentDaily,
        dailyCap,
        dailyCapReached: remainingCap <= 0,
        reason: 'Minimum effort threshold not met (neutralized fewer than 3 threats).',
      };
    }

    let baseCoins = 0;
    let bonusCoins = 0;
    const bonusReasons: string[] = [];

    if (input.status === 'COMPLETED') {
      baseCoins = config.base[input.difficulty] || 50;

      // Cyber Sentinel bonus: >= 90% accuracy and <= 1 friendly-fire/error
      if (input.accuracy >= 90 && incorrectClicks <= 1) {
        bonusCoins += config.bonuses.cyberSentinel;
        bonusReasons.push('Cyber Sentinel Rank S (+25)');
      }

      // Combo streak bonus
      if ((input.maxCombo ?? 0) >= 4) {
        bonusCoins += config.bonuses.comboMaster;
        bonusReasons.push('Defense Streak (+10)');
      }
    } else {
      // Consolation reward for engaging defense before terminal shield depleted
      baseCoins = config.consolationBase;
      bonusReasons.push('Consolation Defense Effort');
    }

    const totalCalculated = baseCoins + bonusCoins;
    const coinsAwarded = Math.min(totalCalculated, remainingCap);

    let reason = `Whack-a-Scam (${input.difficulty} ${input.status}): +${baseCoins} ESHC base`;
    if (bonusReasons.length > 0) {
      reason += ` + ${bonusReasons.join(', ')}`;
    }
    if (coinsAwarded < totalCalculated) {
      reason += ` (Capped by daily arcade limit: ${coinsAwarded}/${totalCalculated})`;
    }

    return {
      eligible: true,
      baseCoins,
      bonusCoins,
      totalCalculated,
      coinsAwarded,
      dailyEarnedToday: currentDaily,
      dailyCap,
      dailyCapReached: remainingCap <= coinsAwarded,
      reason,
    };
  }

  return {
    eligible: false,
    baseCoins: 0,
    bonusCoins: 0,
    totalCalculated: 0,
    coinsAwarded: 0,
    dailyEarnedToday: currentDaily,
    dailyCap,
    dailyCapReached: remainingCap <= 0,
    reason: 'Unrecognized game type.',
  };
}
