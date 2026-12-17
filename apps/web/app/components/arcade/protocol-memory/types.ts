export type Difficulty = 'easy' | 'medium' | 'hard';

export type CardState = 'hidden' | 'flipped' | 'matched';

export interface MemoryPairDefinition {
  id: string;
  concept: string;
  definition: string;
  conceptLabel?: string;
  definitionLabel?: string;
  category: 'Protocol' | 'Smart Contracts' | 'Economics' | 'Security' | 'DeFi' | 'Governance';
  explanation: string;
}

export interface MemoryCard {
  instanceId: string;
  pairId: string;
  text: string;
  role: 'concept' | 'definition';
  category: string;
  label: string;
  explanation: string;
  state: CardState;
}

export type GameStatus = 'idle' | 'playing' | 'completed';

export interface GameStats {
  score: number;
  moves: number;
  matchedPairs: number;
  totalPairs: number;
  timeElapsed: number;
  accuracy: number;
  difficulty: Difficulty;
  consecutiveCombos: number;
  maxCombo: number;
}

export interface DifficultyConfig {
  pairsCount: number;
  label: string;
  description: string;
  gridCols: string;
  targetSeconds: number;
  basePoints: number;
  multiplier: number;
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    pairsCount: 4,
    label: 'Easy',
    description: '4 Matching Pairs (8 Cards) · Casual Pace',
    gridCols: 'grid-cols-2 sm:grid-cols-4',
    targetSeconds: 45,
    basePoints: 100,
    multiplier: 1.0,
  },
  medium: {
    pairsCount: 6,
    label: 'Medium',
    description: '6 Matching Pairs (12 Cards) · Standard Protocol Lab',
    gridCols: 'grid-cols-3 sm:grid-cols-4',
    targetSeconds: 75,
    basePoints: 150,
    multiplier: 1.5,
  },
  hard: {
    pairsCount: 8,
    label: 'Hard',
    description: '8 Matching Pairs (16 Cards) · Master EVM Challenge',
    gridCols: 'grid-cols-4 sm:grid-cols-4',
    targetSeconds: 110,
    basePoints: 200,
    multiplier: 2.0,
  },
};
