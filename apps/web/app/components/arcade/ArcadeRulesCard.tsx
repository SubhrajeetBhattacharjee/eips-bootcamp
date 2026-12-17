'use client';

import React from 'react';
import { ShieldCheck, Coins, Flame, Award, Zap } from 'lucide-react';
import Link from 'next/link';

export function ArcadeRulesCard() {
  return (
    <div className="rounded-2xl bg-card border-2 border-[#dcdad3] dark:border-white/15 p-6 sm:p-8 shadow-[5px_5px_0px_#0e7955] dark:shadow-[5px_5px_0px_rgba(97,217,185,0.25)] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight">
              Arcade Fair Play &amp; Economy Rules
            </h3>
            <p className="text-xs text-muted-foreground">
              Educational gaming mechanics designed for genuine Web3 knowledge retention
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/wallet"
          className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1"
        >
          <span>View Coin Treasury &rarr;</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {/* Rule 1 */}
        <div className="p-4 rounded-2xl bg-muted/40 border border-border/60 space-y-2">
          <div className="flex items-center gap-2 font-bold text-foreground">
            <Coins size={15} className="text-amber-500" />
            <span>Earn ESHC Coins for Every Win</span>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Completing mini-game challenges credits your ETHShala Coin balance. Coins can be used in the upcoming Bazaar for student avatars, badges, and cosmetic profile upgrades.
          </p>
        </div>

        {/* Rule 2 */}
        <div className="p-4 rounded-2xl bg-muted/40 border border-border/60 space-y-2">
          <div className="flex items-center gap-2 font-bold text-foreground">
            <Zap size={15} className="text-emerald-500" />
            <span>XP Is Strictly Merit-Based</span>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            XP unlocks player levels and tournament leaderboard ranks. Following our core fair-play philosophy, XP cannot be purchased with coins or crypto and is awarded strictly through gameplay and learning.
          </p>
        </div>

        {/* Rule 3 */}
        <div className="p-4 rounded-2xl bg-muted/40 border border-border/60 space-y-2">
          <div className="flex items-center gap-2 font-bold text-foreground">
            <ShieldCheck size={15} className="text-emerald-600 dark:text-emerald-400" />
            <span>Anti-Bot &amp; Daily Caps</span>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Arcade rewards include healthy daily reward cooldowns to encourage consistent daily learning streaks over grinding. Play at your own pace and revisit daily!
          </p>
        </div>
      </div>
    </div>
  );
}

export default ArcadeRulesCard;
