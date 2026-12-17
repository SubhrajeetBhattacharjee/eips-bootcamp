'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Difficulty,
  ActiveNode,
  GameStatus,
  GameStats,
  DIFFICULTY_CONFIGS,
  ScamScenario,
} from './types';
import { SCAM_SCENARIOS } from './content';

export function useWhackAScam() {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [status, setStatus] = useState<GameStatus>('idle');
  const [countdown, setCountdown] = useState<number>(3);
  const [nodes, setNodes] = useState<Record<number, ActiveNode | null>>({
    0: null,
    1: null,
    2: null,
    3: null,
    4: null,
    5: null,
    6: null,
    7: null,
    8: null,
  });

  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(3);
  const [clientSessionId, setClientSessionId] = useState<string>(
    () => `ws-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  );
  const [timeRemaining, setTimeRemaining] = useState<number>(60);
  const [scamsWhacked, setScamsWhacked] = useState<number>(0);
  const [scamsMissed, setScamsMissed] = useState<number>(0);
  const [incorrectClicks, setIncorrectClicks] = useState<number>(0);
  const [legitIgnored, setLegitIgnored] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [encounteredThreats, setEncounteredThreats] = useState<ScamScenario[]>([]);
  const [lastDebrief, setLastDebrief] = useState<{
    isCorrect: boolean;
    title: string;
    explanation: string;
    points: number;
  } | null>(null);

  const config = DIFFICULTY_CONFIGS[difficulty];
  const spawnTimerRef = useRef<NodeJS.Timeout | null>(null);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const clockTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Clear all running timers on unmount
  useEffect(() => {
    return () => {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      if (clockTimerRef.current) clearInterval(clockTimerRef.current);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, []);

  // 3-2-1 Countdown before action begins
  useEffect(() => {
    if (status === 'countdown') {
      countdownTimerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(countdownTimerRef.current!);
            setStatus('playing');
            return 3;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [status]);

  // Round Clock (Decrements every second)
  useEffect(() => {
    if (status === 'playing') {
      clockTimerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(clockTimerRef.current!);
            setStatus('completed');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (clockTimerRef.current) clearInterval(clockTimerRef.current);
    }
    return () => {
      if (clockTimerRef.current) clearInterval(clockTimerRef.current);
    };
  }, [status]);

  // Main Item Spawn Loop
  useEffect(() => {
    if (status === 'playing') {
      spawnTimerRef.current = setInterval(() => {
        setNodes((prevNodes) => {
          const activeCount = Object.values(prevNodes).filter(
            (n) => n && n.state === 'active'
          ).length;

          if (activeCount >= config.maxConcurrentItems) {
            return prevNodes;
          }

          // Find empty node slots
          const emptySlots = Object.keys(prevNodes)
            .map(Number)
            .filter((id) => !prevNodes[id]);

          if (emptySlots.length === 0) return prevNodes;

          // Pick random empty slot
          const targetSlot =
            emptySlots[Math.floor(Math.random() * emptySlots.length)];

          // Select random scenario (weighted by scamRatio)
          const isScam = Math.random() < config.scamRatio;
          const candidatePool = SCAM_SCENARIOS.filter((s) =>
            isScam ? s.type === 'scam' : s.type === 'legit'
          );
          const scenario =
            candidatePool[Math.floor(Math.random() * candidatePool.length)];

          const now = Date.now();
          const newNode: ActiveNode = {
            nodeId: targetSlot,
            scenario,
            spawnedAt: now,
            expiresAt: now + config.reactionWindowMs,
            durationMs: config.reactionWindowMs,
            state: 'active',
          };

          return {
            ...prevNodes,
            [targetSlot]: newNode,
          };
        });
      }, config.spawnIntervalMs);
    } else {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    }
    return () => {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    };
  }, [status, config]);

  // Fast Expiration Tick (Checks every 100ms)
  useEffect(() => {
    if (status === 'playing') {
      gameLoopRef.current = setInterval(() => {
        const now = Date.now();

        setNodes((prevNodes) => {
          let hasChanges = false;
          const updatedNodes = { ...prevNodes };

          Object.entries(prevNodes).forEach(([key, node]) => {
            const slotId = Number(key);
            if (node && node.state === 'active' && now >= node.expiresAt) {
              hasChanges = true;
              if (node.scenario.type === 'scam') {
                // MISSED SCAM
                setScamsMissed((m) => m + 1);
                setStreak(0);
                setLives((l) => {
                  const newLives = Math.max(0, l - 1);
                  if (newLives === 0) {
                    setStatus('game_over');
                  }
                  return newLives;
                });
                setScore((s) => Math.max(0, s - 25));
                setLastDebrief({
                  isCorrect: false,
                  title: `Missed Scam: ${node.scenario.title}`,
                  explanation: node.scenario.explanation,
                  points: -25,
                });
              } else {
                // LEGIT ITEM SAFELY IGNORED
                setLegitIgnored((li) => li + 1);
                setScore((s) => s + 25);
                setLastDebrief({
                  isCorrect: true,
                  title: `Safe Pass: ${node.scenario.title}`,
                  explanation: node.scenario.explanation,
                  points: 25,
                });
              }
              updatedNodes[slotId] = null;
            }
          });

          return hasChanges ? updatedNodes : prevNodes;
        });
      }, 100);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [status]);

  // Whack Click Handler
  const whackNode = useCallback(
    (nodeId: number) => {
      if (status !== 'playing') return;

      const activeNode = nodes[nodeId];
      if (!activeNode || activeNode.state !== 'active') return;

      const now = Date.now();
      const reactionMs = now - activeNode.spawnedAt;

      if (activeNode.scenario.type === 'scam') {
        // SUCCESSFUL SCAM WHACK
        const nextWhacked = scamsWhacked + 1;
        setScamsWhacked(nextWhacked);
        setReactionTimes((prev) => [...prev, reactionMs]);

        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setMaxStreak((prev) => Math.max(prev, nextStreak));

        // Scoring: Base (100 * multiplier) + Streak Bonus
        const points = Math.round(
          100 * config.scoreMultiplier + nextStreak * 15
        );
        setScore((s) => s + points);

        setEncounteredThreats((prev) => {
          if (!prev.some((t) => t.id === activeNode.scenario.id)) {
            return [...prev, activeNode.scenario];
          }
          return prev;
        });

        setLastDebrief({
          isCorrect: true,
          title: `Neutralized: ${activeNode.scenario.title}`,
          explanation: activeNode.scenario.explanation,
          points,
        });

        // Trigger visual whack animation
        setNodes((prev) => ({
          ...prev,
          [nodeId]: { ...activeNode, state: 'whacked' },
        }));

        setTimeout(() => {
          setNodes((prev) => ({
            ...prev,
            [nodeId]: null,
          }));
        }, 350);
      } else {
        // FALSE ALARM (Clicked legitimate interaction!)
        const nextIncorrect = incorrectClicks + 1;
        setIncorrectClicks(nextIncorrect);
        setStreak(0);

        setScore((s) => Math.max(0, s - 50));
        setLives((l) => {
          const nextLives = Math.max(0, l - 1);
          if (nextLives === 0) {
            setStatus('game_over');
          }
          return nextLives;
        });

        setLastDebrief({
          isCorrect: false,
          title: `Friendly Fire! That was Legitimate`,
          explanation: activeNode.scenario.explanation,
          points: -50,
        });

        // Trigger visual penalty animation
        setNodes((prev) => ({
          ...prev,
          [nodeId]: { ...activeNode, state: 'penalized' },
        }));

        setTimeout(() => {
          setNodes((prev) => ({
            ...prev,
            [nodeId]: null,
          }));
        }, 350);
      }
    },
    [nodes, status, scamsWhacked, streak, config, incorrectClicks]
  );

  // Start Game Action
  const startCountdown = useCallback(
    (targetDifficulty?: Difficulty) => {
      const diff = targetDifficulty || difficulty;
      if (targetDifficulty) setDifficulty(targetDifficulty);

      setNodes({
        0: null,
        1: null,
        2: null,
        3: null,
        4: null,
        5: null,
        6: null,
        7: null,
        8: null,
      });

      setScore(0);
      setLives(3);
      setTimeRemaining(DIFFICULTY_CONFIGS[diff].roundDurationSeconds);
      setScamsWhacked(0);
      setScamsMissed(0);
      setIncorrectClicks(0);
      setLegitIgnored(0);
      setStreak(0);
      setMaxStreak(0);
      setReactionTimes([]);
      setEncounteredThreats([]);
      setLastDebrief(null);
      setCountdown(3);
      setClientSessionId(`ws-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);
      setStatus('countdown');
    },
    [difficulty]
  );

  const restartGame = useCallback(() => {
    startCountdown(difficulty);
  }, [startCountdown, difficulty]);

  const selectDifficulty = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setStatus('idle');
  }, []);

  // Compute final statistics
  const totalDecisions = scamsWhacked + incorrectClicks + scamsMissed;
  const accuracy =
    totalDecisions > 0
      ? Math.min(100, Math.round((scamsWhacked / totalDecisions) * 100))
      : 100;

  const avgReactionTimeMs =
    reactionTimes.length > 0
      ? Math.round(
          reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length
        )
      : 0;

  const stats: GameStats = {
    score,
    scamsWhacked,
    scamsMissed,
    incorrectClicks,
    legitIgnored,
    currentStreak: streak,
    maxStreak,
    lives,
    maxLives: 3,
    avgReactionTimeMs,
    accuracy,
    timeRemaining,
    difficulty,
    encounteredThreats,
  };

  return {
    difficulty,
    status,
    countdown,
    nodes,
    score,
    lives,
    clientSessionId,
    timeRemaining,
    streak,
    maxStreak,
    lastDebrief,
    stats,
    selectDifficulty,
    startCountdown,
    restartGame,
    whackNode,
  };
}
