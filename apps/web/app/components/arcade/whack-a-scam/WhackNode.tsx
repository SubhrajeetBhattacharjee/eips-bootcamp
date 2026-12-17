'use client';

import React, { useState, useEffect } from 'react';
import { ActiveNode } from './types';
import { ShieldAlert, ShieldCheck, Zap, AlertTriangle, CheckCircle2, Crosshair } from 'lucide-react';

interface WhackNodeProps {
  nodeId: number;
  node: ActiveNode | null;
  onWhack: (nodeId: number) => void;
  disabled: boolean;
}

export function WhackNode({ nodeId, node, onWhack, disabled }: WhackNodeProps) {
  const [remainingPercent, setRemainingPercent] = useState<number>(100);

  // Smooth countdown bar for active item
  useEffect(() => {
    if (!node || node.state !== 'active') {
      setRemainingPercent(100);
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const timeLeft = Math.max(0, node.expiresAt - now);
      const pct = (timeLeft / node.durationMs) * 100;
      setRemainingPercent(pct);
    }, 50);

    return () => clearInterval(interval);
  }, [node]);

  const handleClick = () => {
    if (!disabled && node && node.state === 'active') {
      onWhack(nodeId);
    }
  };

  // 1. EMPTY RADAR SLOT
  if (!node) {
    return (
      <div className="relative aspect-4/3 sm:aspect-square w-full rounded-3xl bg-card/60 dark:bg-[#071611]/60 border border-border/50 flex flex-col items-center justify-center p-3 select-none overflow-hidden transition-all group hover:border-emerald-500/30">
        {/* Radar Crosshair Matrix */}
        <div
          className="absolute inset-0 opacity-[0.04] text-emerald-400 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle, currentColor 1px, transparent 1px)',
            backgroundSize: '16px 16px',
          }}
        />

        <div className="w-8 h-8 rounded-full border border-border/40 text-muted-foreground/30 flex items-center justify-center group-hover:text-emerald-500/40 group-hover:border-emerald-500/40 transition-colors">
          <Crosshair size={14} className="animate-spin-slow" />
        </div>

        <span className="text-[9px] font-mono text-muted-foreground/40 mt-1 uppercase tracking-widest">
          Slot {nodeId + 1} · Ready
        </span>
      </div>
    );
  }

  // 2. HIT / WHACKED STATE (Explosive neutralization feedback)
  if (node.state === 'whacked') {
    return (
      <div className="relative aspect-4/3 sm:aspect-square w-full rounded-3xl bg-emerald-500/20 border-2 border-emerald-400 flex flex-col items-center justify-center p-3 text-center shadow-[0_0_24px_rgba(16,185,129,0.5)] animate-in zoom-in-95 duration-200">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-emerald-950 flex items-center justify-center text-xl font-black shadow-md animate-bounce">
          <Zap size={24} className="fill-current" />
        </div>
        <span className="text-xs font-black text-emerald-400 uppercase tracking-widest mt-2">
          CAUGHT!
        </span>
      </div>
    );
  }

  // 3. PENALIZED STATE (False alarm friendly fire)
  if (node.state === 'penalized') {
    return (
      <div className="relative aspect-4/3 sm:aspect-square w-full rounded-3xl bg-rose-500/20 border-2 border-rose-500 flex flex-col items-center justify-center p-3 text-center shadow-[0_0_24px_rgba(244,63,94,0.5)] animate-shake duration-200">
        <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white flex items-center justify-center text-xl font-black shadow-md">
          <AlertTriangle size={24} />
        </div>
        <span className="text-xs font-black text-rose-400 uppercase tracking-widest mt-2">
          SAFE LINK!
        </span>
      </div>
    );
  }

  // 4. ACTIVE TARGET (Scam or Legit)
  const isScam = node.scenario.type === 'scam';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      className={`relative aspect-4/3 sm:aspect-square w-full rounded-3xl p-3 sm:p-4 flex flex-col justify-between select-none cursor-pointer overflow-hidden transition-all duration-150 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg border-2 ${
        isScam
          ? 'bg-linear-to-b from-card via-[#200e0e] to-card border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.25)] ring-1 ring-rose-500/40'
          : 'bg-linear-to-b from-card via-[#091b22] to-card border-cyan-500/70 shadow-[0_0_16px_rgba(6,182,212,0.2)]'
      }`}
    >
      {/* Top Countdown Time Bar */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-muted/60 overflow-hidden">
        <div
          className={`h-full transition-all duration-75 ${
            isScam ? 'bg-rose-500' : 'bg-cyan-400'
          }`}
          style={{ width: `${remainingPercent}%` }}
        />
      </div>

      {/* Target Category & Badge Header */}
      <div className="flex items-center justify-between gap-1 pt-1 z-10">
        <span
          className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
            isScam
              ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse'
              : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
          }`}
        >
          {isScam ? '⚠️ SCAM' : '🛡️ LEGIT'}
        </span>

        <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase">
          {node.scenario.category}
        </span>
      </div>

      {/* Center Details */}
      <div className="space-y-1 my-auto text-left z-10">
        <p className="text-xs sm:text-sm font-black text-foreground tracking-tight leading-snug line-clamp-2">
          {node.scenario.title}
        </p>
        <p className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground leading-snug line-clamp-2">
          {node.scenario.subtitle}
        </p>
      </div>

      {/* Bottom Action Prompts */}
      <div className="z-10 pt-1">
        {isScam ? (
          <div className="w-full py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px] uppercase tracking-wider text-center shadow-xs flex items-center justify-center gap-1">
            <Zap size={11} className="fill-current" />
            <span>WHACK TO ELIMINATE</span>
          </div>
        ) : (
          <div className="w-full py-1.5 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-bold text-[9px] uppercase tracking-wider text-center">
            DO NOT CLICK · SAFE TO PASS
          </div>
        )}
      </div>
    </div>
  );
}

export default WhackNode;
