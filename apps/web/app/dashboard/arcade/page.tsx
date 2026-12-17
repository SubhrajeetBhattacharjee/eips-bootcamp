'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/app/lib/auth-client';
import { DashboardShell } from '@/app/components/dashboard/DashboardShell';
import LoadingScreen from '@/app/components/ui/LoadingScreen';
import { ArcadeHero } from '@/app/components/arcade/ArcadeHero';
import { ArcadeStats } from '@/app/components/arcade/ArcadeStats';
import { ArcadeGameCard, type GameCardData } from '@/app/components/arcade/ArcadeGameCard';
import { ArcadeRulesCard } from '@/app/components/arcade/ArcadeRulesCard';
import { TopUpModal } from '@/app/components/wallet/TopUpModal';
import { getUserCoinBalanceAction, getUserCoinHistoryAction } from '@/app/actions/coins';
import { getUserTotalXp } from '@/app/actions/topbar';
import { getArcadeStatsAction, type RecentArcadeSession } from '@/app/actions/arcade';
import { RefreshCw, Gamepad2, BarChart2, Filter, History, CheckCircle2, AlertOctagon, Trophy } from 'lucide-react';
import { toast } from 'sonner';

const ARCADE_GAMES: GameCardData[] = [
  {
    id: 'protocol-memory',
    title: 'Protocol Memory',
    tagline: 'Master Ethereum protocol standards, opcode pairs, and EVM architecture.',
    description: 'An educational card-matching memory challenge. Pair matching EIP concepts, bytecode opcodes, and contract design patterns against the countdown clock to earn coin bonuses.',
    difficulty: 'Easy',
    duration: '2 Mins',
    xpReward: 100,
    coinReward: 50,
    status: 'available',
    route: '/dashboard/arcade/protocol-memory',
    category: 'EVM Memory',
    accentColor: 'emerald',
    icon: 'memory',
  },
  {
    id: 'whack-a-scam',
    title: 'Whack-a-Scam',
    tagline: 'Defend your wallet by spotting phishing sites, malicious permits, and fake airdrops.',
    description: 'A rapid reaction security reflex game. Test your ability to identify suspicious Web3 signatures, honeypots, and spoofed domains in real time. Fast hands keep your assets safe!',
    difficulty: 'Medium',
    duration: '90 Secs',
    xpReward: 150,
    coinReward: 75,
    status: 'available',
    route: '/dashboard/arcade/whack-a-scam',
    category: 'Web3 Security',
    accentColor: 'amber',
    icon: 'scam',
  },
  {
    id: 'gas-optimizer',
    title: 'Gas Optimizer',
    tagline: 'Optimize Solidity storage slots and bytecode to minimize transaction fees.',
    description: 'Arrange variable packing, memory vs storage pointers, and assembly shortcuts to achieve the lowest gas consumption for real Ethereum smart contracts.',
    difficulty: 'Hard',
    duration: '3 Mins',
    xpReward: 250,
    coinReward: 120,
    status: 'coming_soon',
    route: '#',
    category: 'Solidity Logic',
    accentColor: 'cyan',
    icon: 'gas',
  },
  {
    id: 'consensus-runner',
    title: 'Consensus Runner',
    tagline: 'Navigate PoS beacon chain slots, validator attestations, and finality checkpoints.',
    description: 'An interactive obstacle runner through Ethereum consensus blocks. Propose valid execution payloads and maintain network sync under dynamic latency conditions.',
    difficulty: 'Medium',
    duration: '2.5 Mins',
    xpReward: 180,
    coinReward: 90,
    status: 'coming_soon',
    route: '#',
    category: 'Consensus Layer',
    accentColor: 'purple',
    icon: 'puzzle',
  },
];

export default function ArcadePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const isSignedIn = !!user;

  const [coinBalance, setCoinBalance] = useState<number>(0);
  const [totalXp, setTotalXp] = useState<number>(0);
  const [totalCoinsEarned, setTotalCoinsEarned] = useState<number>(0);
  const [dailyCoinsEarned, setDailyCoinsEarned] = useState<number>(0);
  const [totalGamesPlayed, setTotalGamesPlayed] = useState<number>(0);
  const [completedGames, setCompletedGames] = useState<number>(0);
  const [highestScore, setHighestScore] = useState<number | null>(null);
  const [bestMemory, setBestMemory] = useState<number>(0);
  const [bestWhack, setBestWhack] = useState<number>(0);
  const [recentSessions, setRecentSessions] = useState<RecentArcadeSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [filterDifficulty, setFilterDifficulty] = useState<string>('ALL');

  const loadArcadeData = useCallback(async () => {
    try {
      const [balance, xp, history, arcadeStats] = await Promise.all([
        getUserCoinBalanceAction(),
        getUserTotalXp(),
        getUserCoinHistoryAction(50),
        getArcadeStatsAction(),
      ]);

      setCoinBalance(balance);
      setTotalXp(xp);

      // Set authoritative arcade coins earned from real coin transactions
      setTotalCoinsEarned(arcadeStats.totalArcadeCoinsEarned);
      setDailyCoinsEarned(arcadeStats.dailyArcadeCoinsEarned);

      // Persistent Arcade Telemetry from real ArcadeSession records
      setTotalGamesPlayed(arcadeStats.totalGamesPlayed);
      setCompletedGames(arcadeStats.totalCompletedSessions);
      setHighestScore(arcadeStats.highestScore > 0 ? arcadeStats.highestScore : null);
      setBestMemory(arcadeStats.bestScores.protocolMemory);
      setBestWhack(arcadeStats.bestScores.whackAScam);
      setRecentSessions(arcadeStats.recentSessions);
    } catch (err) {
      console.error('Failed to load arcade data:', err);
      toast.error('Failed to load arcade data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!isSignedIn) {
      router.replace('/sign-in');
      return;
    }
    loadArcadeData();
  }, [isPending, isSignedIn, router, loadArcadeData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadArcadeData();
    toast.success('Arcade stats refreshed');
  };

  const handleTopUpSuccess = (newBalance: number) => {
    setCoinBalance(newBalance);
    loadArcadeData();
  };

  const playerLevel = Math.floor(Math.sqrt((totalXp || 0) / 100)) + 1;

  const filteredGames = filterDifficulty === 'ALL'
    ? ARCADE_GAMES
    : ARCADE_GAMES.filter((g) => g.difficulty.toUpperCase() === filterDifficulty);

  if (isPending || loading) {
    return <LoadingScreen text="Loading the Arcade..." />;
  }

  return (
    <DashboardShell>
      <div className="space-y-8 pb-16 font-sans">
        {/* Top Bar Navigation & Refresh */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">
              Mini-Games &amp; Base L2 Rewards
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card hover:bg-accent text-foreground text-xs font-bold transition-colors cursor-pointer"
              title="Refresh your arcade stats"
            >
              <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* 1. Arcade Hero Banner with Live Coin Balance */}
        <ArcadeHero
          coinBalance={coinBalance}
          playerLevel={playerLevel}
          onOpenTopUp={() => setIsTopUpOpen(true)}
        />

        {/* 2. Player Statistics Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-foreground tracking-tight flex items-center gap-2">
              <BarChart2 size={18} className="text-emerald-600 dark:text-emerald-400" />
              <span>Your Arcade Stats</span>
            </h2>
            <span className="text-xs text-muted-foreground font-semibold">
              Updated Live
            </span>
          </div>

          <ArcadeStats
            totalGamesPlayed={totalGamesPlayed}
            highestScore={highestScore}
            totalCoinsEarned={totalCoinsEarned}
            playerLevel={playerLevel}
            totalXp={totalXp}
            completedGames={completedGames}
            bestMemory={bestMemory}
            bestWhack={bestWhack}
            dailyCoinsEarned={dailyCoinsEarned}
          />
        </div>

        {/* 3. Game Discovery Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
                <Gamepad2 size={22} className="text-emerald-500" />
                <span>Featured Mini-Games</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Select a game mode to test your knowledge, reaction speed, and protocol mastery
              </p>
            </div>

            {/* Difficulty Filter Tabs */}
            <div className="flex items-center gap-1 p-1 bg-muted/60 rounded-xl border border-border/60 self-start sm:self-auto">
              {['ALL', 'EASY', 'MEDIUM', 'HARD'].map((tier) => (
                <button
                  key={tier}
                  onClick={() => setFilterDifficulty(tier)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    filterDifficulty === tier
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          {/* Game Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6">
            {filteredGames.map((game) => (
              <ArcadeGameCard key={game.id} game={game} />
            ))}
          </div>
        </div>

        {/* 4. Recent Arcade Sessions Ledger */}
        {recentSessions.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-foreground tracking-tight flex items-center gap-2">
                <History size={18} className="text-cyan-500" />
                <span>Recent Games</span>
              </h2>
              <span className="text-xs text-muted-foreground font-semibold">
                Saved Match History
              </span>
            </div>

            <div className="rounded-3xl bg-card border border-border overflow-hidden shadow-sm">
              <div className="divide-y divide-border/60">
                {recentSessions.map((session) => (
                  <div
                    key={session.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold shrink-0 ${
                          session.gameId === 'protocol-memory'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        <Gamepad2 size={16} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-black text-foreground capitalize">
                            {session.gameId.replace('-', ' ')}
                          </h4>
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
                            {session.difficulty}
                          </span>
                          <span
                            className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                              session.status === 'COMPLETED'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-rose-500/20 text-rose-400'
                            }`}
                          >
                            {session.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {new Date(session.createdAt).toLocaleDateString()} at{' '}
                          {new Date(session.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          &middot; Duration: {session.durationSeconds}s &middot; Accuracy:{' '}
                          {Math.round(session.accuracy)}%
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-auto">
                      <div className="text-right">
                        <span className="text-lg font-black text-amber-400 font-mono">
                          +{session.score.toLocaleString()}
                        </span>
                        <span className="text-[10px] font-bold text-muted-foreground ml-1">
                          PTS
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. Arcade Fair Play & Rules */}
        <ArcadeRulesCard />

        {/* 5. Top-Up Purchase Modal (Dhanush's coin integration) */}
        <TopUpModal
          isOpen={isTopUpOpen}
          onClose={() => setIsTopUpOpen(false)}
          onSuccess={handleTopUpSuccess}
        />
      </div>
    </DashboardShell>
  );
}
