'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, Flame, Zap, ArrowRight, Share2, BookOpen, Layers, RefreshCw } from 'lucide-react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { toast } from 'sonner';
import type { StreakDay } from '@/app/lib/dashboard';

const quirkyQuotes = [
  (name: string) => `Welcome back, ${name}! My heart says decentralization, but my terminal says 'Out of Gas'. Let's debug this contract together.`,
  (name: string) => `Psst ${name}: once we deploy a smart contract to Ethereum, it's immutable forever. Take your time and build carefully.`,
  (name: string) => `${name}! I spent an hour explaining Zero-Knowledge proofs to my roommate. They still have zero knowledge. Ready for today's lesson?`,
  (name: string) => `Welcome back, ${name}! EVM opcode: 0xFD (REVERT). Let's explore the execution layer step by step today.`,
  (name: string) => `Hey ${name}! Ready to examine EIP-4844 blob space and see how Layer 2 rollups verify their batches?`,
  (name: string) => `${name}! Proof of Work is history, Proof of Stake is live. Let's sharpen our Ethereum fundamentals today.`,
  (name: string) => `Welcome back, ${name}! If a transaction executes and updates the state trie, let's trace exactly how clients verify it.`,
  (name: string) => `${name}! Reentrancy guards armed, overflow checks understood. Let's review secure contract patterns today.`,
  (name: string) => `Welcome back, ${name}! Ethereum produces a slot every 12 seconds. Keep your daily learning pace just as steady.`,
  (name: string) => `Hey ${name}! Account Abstraction (ERC-4337) makes programmable smart accounts possible without seed-phrase anxiety.`,
  (name: string) => `Welcome back, ${name}! Network upgrades shape the protocol, and consistent study builds mastery. Ready for your next module?`,
  (name: string) => `${name}! State trie synced and quizzes ready. Pick up right where you left off.`,
];

interface CampusCommandHubProps {
  user: {
    username: string;
    role: string;
    walletAddress?: string | null;
    authProviders?: string[];
  };
  xp: number;
  referralsCount: number;
  capStatus: string;
  rank: number | null;
  streak: number;
  streakDays: StreakDay[];
  leagueTier?: string;
  leagueRank?: number | null;
  referralCode?: string;
}

export function CampusCommandHub({
  user,
  xp,
  referralsCount,
  capStatus,
  rank,
  streak,
  streakDays,
  leagueTier = 'BRONZE',
  leagueRank,
  referralCode,
}: CampusCommandHubProps) {
  const [selectedDay, setSelectedDay] = useState<StreakDay | null>(null);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [isHyped, setIsHyped] = useState(false);

  const authProviders = user.authProviders || [];
  const isWalletLogin = authProviders.includes('wallet');
  const isGoogleLogin = authProviders.includes('google') && !isWalletLogin;
  const shortWallet = user.walletAddress
    ? `${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}`
    : null;

  // Dynamic Level Calculation matching core XP engine
  const levelInfo = React.useMemo(() => {
    if (xp >= 5000) return { level: 6, title: 'Protocol Architect' };
    if (xp >= 2500) return { level: 5, title: 'Core Contributor' };
    if (xp >= 1200) return { level: 4, title: 'EIP Developer' };
    if (xp >= 600) return { level: 3, title: 'Protocol Explorer' };
    if (xp >= 250) return { level: 2, title: 'Apprentice Coder' };
    return { level: 1, title: 'Novice Builder' };
  }, [xp]);

  const streakBoostInfo = React.useMemo(() => {
    if (streak >= 30) return { text: '3.0x Legendary Boost Active · Milestone 30 Days Achieved!', hasBoost: true };
    if (streak >= 14) return { text: '2.0x Boost Active · Next Milestone at 30 Days (+1,000 XP)', hasBoost: true };
    if (streak >= 7) return { text: '1.5x Boost Active · Next Milestone at 14 Days (+500 XP)', hasBoost: true };
    if (streak >= 3) return { text: '1.2x Boost Active · Next Milestone at 7 Days (+250 XP)', hasBoost: true };
    return { text: 'Complete daily quizzes and study modules to unlock streak multipliers!', hasBoost: false };
  }, [streak]);

  useEffect(() => {
    // Pick a random quirky quote on initial client load
    setQuoteIndex(Math.floor(Math.random() * quirkyQuotes.length));
  }, []);

  const handleNextQuote = () => {
    setIsHyped(true);
    setQuoteIndex((prev) => (prev + 1) % quirkyQuotes.length);
    setTimeout(() => setIsHyped(false), 500);
  };

  const handleShareStreak = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://ethshala.org';
    const link = referralCode ? `${origin}/ref/${referralCode}` : origin;
    const text = `🔥 I'm on a ${streak}-day Ethereum learning streak on ETHShala! Join the campus developer cohort: ${link}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      toast.success('Streak shared to clipboard!');
    }
  };

  return (
    <div className="w-full space-y-8">
      
      {/* =========================================================================
          SECTION 1: HERO MASTHEAD (Clean, open, seamless, no outer box)
          ========================================================================= */}
      <section className="relative w-full pt-2 pb-4">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left: Clean Heading, Subtitle & Primary Actions */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col items-start">
            
            {/* Subtle Label */}
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#075945] dark:bg-[#61d9b9]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#075945] dark:text-[#61d9b9]">
                Ethereum Protocol Track · Campus Builder
              </span>
            </div>

            {/* Clean, Bold Headline */}
            <h1 className="text-foreground font-black text-4xl sm:text-5xl lg:text-5xl tracking-tight leading-[1.05] mb-3">
              <span className="block text-muted-foreground font-medium text-2xl sm:text-3xl mb-1">
                Welcome back,
              </span>
              <span className="text-[#075945] dark:text-[#61d9b9]">
                {user.username}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-muted-foreground text-sm sm:text-base mb-5 max-w-2xl leading-relaxed font-medium">
              Structured EIP modules, daily quizzes, mini-games, and campus workshops.
            </p>

            {/* Network & Community Status Pill */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-card border-2 border-[#dcdad3] dark:border-white/15 text-xs font-medium text-foreground mb-6 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#0e7955] dark:bg-[#61d9b9] animate-pulse" />
              <span className="font-bold text-[#075945] dark:text-[#61d9b9]">Campus Active</span>
              <span className="text-muted-foreground/40">·</span>
              <span className="text-muted-foreground">Joined by 1,200+ student developers</span>
            </div>

            {/* Actions: Clean wrapping layout so nothing overflows or clips horizontally */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 py-1 max-w-full">
              <Link
                href="/dashboard/my-modules"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#064a3a] hover:bg-[#043328] dark:bg-[#61d9b9] dark:hover:bg-[#48d6b2] text-white dark:text-[#06100e] font-bold text-xs sm:text-sm transition-all shadow-md cursor-pointer group shrink-0 whitespace-nowrap"
              >
                <BookOpen size={15} />
                <span>Resume Course</span>
                <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/dashboard/marketplace"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-card hover:bg-muted border-2 border-[#dcdad3] dark:border-white/20 text-foreground text-xs sm:text-sm font-semibold transition-all shadow-xs cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Layers size={15} className="text-[#075945] dark:text-[#61d9b9]" />
                <span>Explore Modules</span>
              </Link>

              {isGoogleLogin ? (
                <div className="shrink-0 whitespace-nowrap inline-flex items-center">
                  <ConnectButton />
                </div>
              ) : isWalletLogin && shortWallet ? (
                <Link
                  href="/dashboard/wallet"
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#f7f8f2] dark:bg-[#0a1a16] border-2 border-[#075945]/30 dark:border-[#61d9b9]/30 text-xs font-mono font-bold text-[#075945] dark:text-[#61d9b9] whitespace-nowrap shrink-0"
                  title="Signed in with Ethereum wallet"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Wallet: {shortWallet}</span>
                </Link>
              ) : null}
            </div>

          </div>

          {/* Right: Big Quirky Dialogue Box on the LEFT + 3D Student Builder on the RIGHT */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-5 lg:gap-6 w-full relative">
            
            {/* The Big Quirky Dialogue Bubble */}
            <div 
              onClick={handleNextQuote}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleNextQuote(); }}
              title="Click to roll another thought! 🎲"
              className={`animate-float-slow relative w-full sm:w-[320px] lg:w-[360px] xl:w-[400px] p-5 sm:p-6 rounded-2xl bg-card border-2 border-[#111] dark:border-white/25 shadow-[5px_5px_0px_#0e7955] dark:shadow-[5px_5px_0px_#f8bd36] cursor-pointer transition-all duration-300 select-none group ${
                isHyped ? 'scale-105 -rotate-1' : 'hover:-translate-y-0.5'
              }`}
            >
              {/* Quirky Quote with animated text transition */}
              <p 
                key={quoteIndex} 
                className="animate-[fade-in_0.3s_ease-out] text-sm sm:text-base font-semibold text-foreground leading-relaxed tracking-tight"
              >
                &ldquo;{quirkyQuotes[quoteIndex](user.username)}&rdquo;
              </p>

              {/* Bottom interactive action bar */}
              <div className="flex items-center justify-between pt-3 mt-3 border-t border-border text-[11px] font-mono text-muted-foreground whitespace-nowrap">
                <span className="flex items-center gap-1.5 text-[#075945] dark:text-[#61d9b9] font-bold">
                  <span>⛓️ builder notes</span>
                </span>
                <span className="flex items-center gap-1 group-hover:text-[#075945] dark:group-hover:text-[#61d9b9] transition-colors">
                  <span>tap to roll</span>
                  <RefreshCw size={11} className={isHyped ? 'animate-spin text-[#075945]' : 'group-hover:rotate-45 transition-transform'} />
                </span>
              </div>

              {/* Speech Bubble Tail on the RIGHT (desktop) */}
              <div className="hidden sm:block absolute top-1/2 -right-2.5 -translate-y-1/2 w-4 h-4 bg-card border-t-2 border-r-2 border-[#111] dark:border-white/25 rotate-45 transform" />

              {/* Speech Bubble Tail on BOTTOM (mobile) */}
              <div className="sm:hidden absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-card border-b-2 border-r-2 border-[#111] dark:border-white/25 rotate-45 transform" />
            </div>

            {/* Student 3D Builder Illustration */}
            <div 
              onClick={handleNextQuote}
              className="relative w-60 sm:w-68 lg:w-72 xl:w-76 shrink-0 aspect-square flex items-center justify-center cursor-pointer select-none"
              title="Click to hear what they are thinking!"
            >
              {/* Crisp tinted ring instead of blurry cyber-glow */}
              <div className="absolute inset-6 rounded-full bg-[#f7f8f2] dark:bg-[#0a1a16] border-2 border-dashed border-[#075945]/20 dark:border-[#61d9b9]/20" />

              {/* Student Illustration */}
              <img
                src="/student-builder-transparent.webp"
                alt="Student Builder"
                className={`relative z-10 w-full h-full object-contain transition-transform duration-300 ${
                  isHyped ? 'scale-105 rotate-1' : 'hover:scale-[1.02]'
                }`}
              />

              {/* Minimal floating tech badge */}
              <div className="absolute bottom-1 left-2 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffd359] border border-[#111]/20 text-[11px] font-mono font-bold text-[#111] shadow-sm">
                <Layers size={12} className="text-[#075945]" />
                <span>EIP-4844 · Blobs</span>
              </div>
            </div>

          </div>

        </div>

      </section>

      {/* =========================================================================
          SECTION 2: DAILY STREAK & BUILDER METRICS (Seamless horizontal flow)
          ========================================================================= */}
      <section className="border-y border-border/60 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Left: Interactive Builder Streak Engine (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl select-none">🔥</span>
                <span className="text-foreground font-black text-2xl tracking-tight">
                  {streak} {streak === 1 ? 'Day' : 'Days'}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                    streak > 0
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25'
                      : 'bg-muted text-muted-foreground border-border'
                  }`}
                >
                  {streak > 0 ? 'Streak Active' : 'Start Today'}
                </span>
              </div>

              <button
                onClick={handleShareStreak}
                title="Share Streak"
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
              >
                <Share2 size={15} />
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-primary dark:text-emerald-400 mb-3">
              <Zap size={13} className={streakBoostInfo.hasBoost ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground'} />
              <span>{streakBoostInfo.text}</span>
            </div>

            {/* 7-Day Week Bar */}
            <div className="grid grid-cols-7 gap-1.5 mb-2">
              {streakDays.map((sd, idx) => {
                const isToday = idx === streakDays.length - 1;
                const isSelected = selectedDay?.date === sd.date;

                return (
                  <button
                    key={sd.date + idx}
                    onClick={() => setSelectedDay(sd)}
                    className={`flex flex-col items-center justify-center py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                      sd.active
                        ? 'bg-amber-500/15 dark:bg-amber-500/25 border-amber-500/40 text-amber-700 dark:text-amber-300 shadow-xs'
                        : 'bg-muted/40 border-border/40 text-muted-foreground hover:bg-muted'
                    } ${isToday ? 'ring-2 ring-primary/40' : ''} ${isSelected ? 'ring-2 ring-amber-500' : ''}`}
                  >
                    <span className="text-[10px] text-muted-foreground font-medium mb-0.5">{sd.day}</span>
                    <span className="text-xs">
                      {sd.active ? '🔥' : '·'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected day tooltip */}
            {selectedDay && (
              <div className="text-xs text-muted-foreground flex items-center justify-between pt-1">
                <span className="font-medium text-foreground">{selectedDay.fullDay} ({selectedDay.date}):</span>
                <span className={selectedDay.active ? 'text-primary dark:text-emerald-400 font-semibold' : 'text-muted-foreground'}>
                  {selectedDay.active ? (selectedDay.xp > 0 ? `+${selectedDay.xp} XP earned` : 'Active session') : 'Rest day'}
                </span>
              </div>
            )}

          </div>

          {/* Right: Core Metrics HUD (7 cols) - Clean open stats without rounded card boxes */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4 divide-x-0 sm:divide-x divide-border/60">
            
              {/* Metric 1: Total XP */}
              <div className="sm:pl-4 first:pl-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Total XP</p>
                <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{xp.toLocaleString()}</p>
                <p className="text-xs font-semibold text-primary dark:text-emerald-400 mt-0.5">Level {levelInfo.level} · {levelInfo.title}</p>
              </div>

            {/* Metric 2: Campus Rank */}
            <Link href="/dashboard/leaderboard" className="sm:pl-4 block group hover:opacity-90 transition-opacity">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5 flex items-center justify-between">
                <span>Campus Rank</span>
                <span className="text-[9px] font-mono text-primary dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
              </p>
              <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                {rank ? `#${rank}` : 'Top 10'}
              </p>
              <p className="text-xs font-semibold text-primary dark:text-emerald-400 mt-0.5">
                Cohort Leaderboard
              </p>
            </Link>

            {/* Metric 3: Referrals */}
            <div className="sm:pl-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Referrals</p>
              <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{referralsCount}</p>
              <p className="text-xs font-semibold text-muted-foreground mt-0.5">Peers Invited</p>
            </div>

            {/* Metric 4: CAP Status */}
            <div className="sm:pl-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">CAP Status</p>
              <p className="text-2xl sm:text-3xl font-black text-primary dark:text-emerald-400 tracking-tight">{capStatus}</p>
              <p className="text-xs font-semibold text-muted-foreground mt-0.5">{user.role}</p>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
}

export default CampusCommandHub;
