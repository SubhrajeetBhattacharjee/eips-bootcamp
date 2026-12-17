export type Difficulty = 'easy' | 'medium' | 'hard';

export type ItemType = 'scam' | 'legit';

export type NodeState = 'empty' | 'active' | 'whacked' | 'penalized' | 'expired';

export interface ScamScenario {
  id: string;
  type: ItemType;
  title: string;
  subtitle: string;
  details: string;
  category:
    | 'Phishing Domain'
    | 'Malicious Approval'
    | 'Seed Phrase Theft'
    | 'Fake Giveaway'
    | 'Social Engineering'
    | 'Impersonation'
    | 'Honeypot Contract'
    | 'Legit Protocol'
    | 'Verified Interaction';
  explanation: string;
  dangerLevel?: 'CRITICAL' | 'HIGH' | 'SAFE';
}

export interface ActiveNode {
  nodeId: number;
  scenario: ScamScenario;
  spawnedAt: number;
  expiresAt: number;
  durationMs: number;
  state: NodeState;
}

export type GameStatus = 'idle' | 'countdown' | 'playing' | 'game_over' | 'completed';

export interface GameStats {
  score: number;
  scamsWhacked: number;
  scamsMissed: number;
  incorrectClicks: number;
  legitIgnored: number;
  currentStreak: number;
  maxStreak: number;
  lives: number;
  maxLives: number;
  avgReactionTimeMs: number;
  accuracy: number;
  timeRemaining: number;
  difficulty: Difficulty;
  encounteredThreats: ScamScenario[];
}

export interface DifficultyConfig {
  label: string;
  description: string;
  reactionWindowMs: number; // Duration each item stays on screen
  spawnIntervalMs: number;  // Interval between new spawns
  maxConcurrentItems: number;
  scamRatio: number;        // Probability of an item being a scam vs legit (e.g. 0.65)
  roundDurationSeconds: number;
  scoreMultiplier: number;
  targetReactionMs: number;
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    label: 'Easy',
    description: 'Slower appearances, 3.5s reaction window · Cadet Defense',
    reactionWindowMs: 3500,
    spawnIntervalMs: 2200,
    maxConcurrentItems: 2,
    scamRatio: 0.65,
    roundDurationSeconds: 60,
    scoreMultiplier: 1.0,
    targetReactionMs: 1500,
  },
  medium: {
    label: 'Medium',
    description: 'Faster appearances, 2.4s reaction window · Standard Terminal',
    reactionWindowMs: 2400,
    spawnIntervalMs: 1500,
    maxConcurrentItems: 3,
    scamRatio: 0.6,
    roundDurationSeconds: 60,
    scoreMultiplier: 1.5,
    targetReactionMs: 1000,
  },
  hard: {
    label: 'Hard',
    description: 'Rapid appearances, 1.5s reaction window · Cyber Sentinel',
    reactionWindowMs: 1500,
    spawnIntervalMs: 1000,
    maxConcurrentItems: 4,
    scamRatio: 0.55,
    roundDurationSeconds: 60,
    scoreMultiplier: 2.0,
    targetReactionMs: 650,
  },
};
