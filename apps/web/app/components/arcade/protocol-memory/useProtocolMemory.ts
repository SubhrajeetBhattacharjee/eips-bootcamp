'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Difficulty,
  MemoryCard,
  GameStatus,
  GameStats,
  DIFFICULTY_CONFIGS,
} from './types';
import { PROTOCOL_MEMORY_PAIRS } from './content';

// Fisher-Yates array shuffle
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function useProtocolMemory() {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [status, setStatus] = useState<GameStatus>('idle');
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [score, setScore] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [clientSessionId, setClientSessionId] = useState<string>(
    () => `pm-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  );
  const [isLocked, setIsLocked] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [mismatchTrigger, setMismatchTrigger] = useState(0);
  const [lastMatch, setLastMatch] = useState<{
    concept: string;
    definition: string;
    explanation: string;
  } | null>(null);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const config = DIFFICULTY_CONFIGS[difficulty];
  const totalPairs = config.pairsCount;

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Timer loop when playing
  useEffect(() => {
    if (status === 'playing') {
      timerRef.current = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [status]);

  // Setup cards for selected difficulty
  const initializeCards = useCallback((diff: Difficulty): MemoryCard[] => {
    const currentConfig = DIFFICULTY_CONFIGS[diff];
    // Select pairs randomly from the content library
    const shuffledPairs = shuffleArray(PROTOCOL_MEMORY_PAIRS).slice(
      0,
      currentConfig.pairsCount
    );

    const generatedCards: MemoryCard[] = [];

    shuffledPairs.forEach((pair) => {
      // Concept Card
      generatedCards.push({
        instanceId: `${pair.id}-concept`,
        pairId: pair.id,
        text: pair.concept,
        role: 'concept',
        category: pair.category,
        label: pair.conceptLabel || 'Concept',
        explanation: pair.explanation,
        state: 'hidden',
      });

      // Definition Card
      generatedCards.push({
        instanceId: `${pair.id}-definition`,
        pairId: pair.id,
        text: pair.definition,
        role: 'definition',
        category: pair.category,
        label: pair.definitionLabel || 'Definition',
        explanation: pair.explanation,
        state: 'hidden',
      });
    });

    return shuffleArray(generatedCards);
  }, []);

  // Start game action
  const startGame = useCallback(
    (chosenDifficulty?: Difficulty) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      const targetDiff = chosenDifficulty || difficulty;
      if (chosenDifficulty) {
        setDifficulty(chosenDifficulty);
      }

      const freshCards = initializeCards(targetDiff);
      setCards(freshCards);
      setFlippedIndices([]);
      setMoves(0);
      setMatchedPairs(0);
      setScore(0);
      setTimeElapsed(0);
      setIsLocked(false);
      setCombo(0);
      setMaxCombo(0);
      setLastMatch(null);
      setClientSessionId(`pm-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);
      setStatus('playing');
    },
    [difficulty, initializeCards]
  );

  // Restart game
  const restartGame = useCallback(() => {
    startGame(difficulty);
  }, [startGame, difficulty]);

  // Difficulty change
  const selectDifficulty = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setStatus('idle');
  }, []);

  // Flip card handler
  const flipCard = useCallback(
    (index: number) => {
      // Strict guard checks
      if (status !== 'playing' || isLocked) return;
      if (index < 0 || index >= cards.length) return;

      const card = cards[index];
      // Prevent flipping already flipped or matched cards
      if (card.state === 'flipped' || card.state === 'matched') return;
      // Prevent clicking the same card twice
      if (flippedIndices.includes(index)) return;
      // Prevent more than 2 cards flipped
      if (flippedIndices.length >= 2) return;

      // Flip the target card
      const newCards = [...cards];
      newCards[index] = { ...card, state: 'flipped' };
      setCards(newCards);

      const nextFlipped = [...flippedIndices, index];
      setFlippedIndices(nextFlipped);

      // If this is the second card flipped, evaluate match
      if (nextFlipped.length === 2) {
        const firstIdx = nextFlipped[0];
        const secondIdx = nextFlipped[1];
        const firstCard = newCards[firstIdx];
        const secondCard = newCards[secondIdx];

        const nextMoves = moves + 1;
        setMoves(nextMoves);

        // Check if cards match
        if (firstCard.pairId === secondCard.pairId) {
          // MATCH FOUND!
          const nextMatchedPairs = matchedPairs + 1;
          const nextCombo = combo + 1;
          const nextMaxCombo = Math.max(maxCombo, nextCombo);
          setCombo(nextCombo);
          setMaxCombo(nextMaxCombo);

          // Calculate match points: base points + combo streak bonus
          const matchPoints = Math.round(
            50 * config.multiplier + (nextCombo > 1 ? (nextCombo - 1) * 25 : 0)
          );
          const updatedScore = score + matchPoints;
          setScore(updatedScore);

          setLastMatch({
            concept: firstCard.role === 'concept' ? firstCard.text : secondCard.text,
            definition:
              firstCard.role === 'definition' ? firstCard.text : secondCard.text,
            explanation: firstCard.explanation,
          });

          // Mark cards as matched
          const matchedCards = [...newCards];
          matchedCards[firstIdx] = { ...firstCard, state: 'matched' };
          matchedCards[secondIdx] = { ...secondCard, state: 'matched' };
          setCards(matchedCards);
          setMatchedPairs(nextMatchedPairs);
          setFlippedIndices([]);

          // Check for Game Completion
          if (nextMatchedPairs === totalPairs) {
            // Calculate final bonuses
            const timeBonus = Math.max(
              0,
              Math.round((config.targetSeconds - timeElapsed) * 6 * config.multiplier)
            );
            const perfectMoves = totalPairs;
            const accuracyBonus = Math.max(
              0,
              Math.round((perfectMoves * 2 - nextMoves) * 15 * config.multiplier)
            );
            const finalScore = updatedScore + timeBonus + accuracyBonus;

            setScore(finalScore);
            setStatus('completed');
          }
        } else {
          // MISMATCH
          setIsLocked(true);
          setCombo(0);
          setMismatchTrigger((prev) => prev + 1);

          timeoutRef.current = setTimeout(() => {
            setCards((prevCards) => {
              const resetCards = [...prevCards];
              if (resetCards[firstIdx] && resetCards[firstIdx].state !== 'matched') {
                resetCards[firstIdx] = { ...resetCards[firstIdx], state: 'hidden' };
              }
              if (resetCards[secondIdx] && resetCards[secondIdx].state !== 'matched') {
                resetCards[secondIdx] = { ...resetCards[secondIdx], state: 'hidden' };
              }
              return resetCards;
            });
            setFlippedIndices([]);
            setIsLocked(false);
          }, 900);
        }
      }
    },
    [
      cards,
      flippedIndices,
      status,
      isLocked,
      moves,
      matchedPairs,
      combo,
      maxCombo,
      score,
      timeElapsed,
      config,
      totalPairs,
    ]
  );

  // Calculate Accuracy percentage
  const accuracy =
    moves > 0 ? Math.min(100, Math.round((matchedPairs / moves) * 100)) : 100;

  const stats: GameStats = {
    score,
    moves,
    matchedPairs,
    totalPairs,
    timeElapsed,
    accuracy,
    difficulty,
    consecutiveCombos: combo,
    maxCombo,
  };

  return {
    difficulty,
    status,
    cards,
    flippedIndices,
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
  };
}
