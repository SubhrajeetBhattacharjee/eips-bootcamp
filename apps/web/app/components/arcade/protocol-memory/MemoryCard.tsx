'use client';

import React from 'react';
import { MemoryCard as MemoryCardType } from './types';
import { Check, Sparkles, Cpu, Layers } from 'lucide-react';

interface MemoryCardProps {
  card: MemoryCardType;
  index: number;
  onFlip: (index: number) => void;
  disabled: boolean;
  isMismatched?: boolean;
}

export function MemoryCard({
  card,
  index,
  onFlip,
  disabled,
  isMismatched,
}: MemoryCardProps) {
  const isFlipped = card.state === 'flipped' || card.state === 'matched';
  const isMatched = card.state === 'matched';

  const handleClick = () => {
    if (!disabled && card.state === 'hidden') {
      onFlip(index);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      role="button"
      tabIndex={card.state === 'hidden' && !disabled ? 0 : -1}
      aria-label={`${card.role === 'concept' ? 'Concept' : 'Definition'} card: ${isFlipped ? card.text : 'Face down'}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`group relative aspect-4/5 sm:aspect-square w-full select-none cursor-pointer transition-all duration-300 transform perspective-1000 ${
        disabled && card.state === 'hidden' ? 'cursor-not-allowed opacity-90' : ''
      } ${isMismatched && card.state === 'flipped' ? 'animate-shake' : ''}`}
    >
      {/* 3D Card Flipper Inner */}
      <div
        className={`relative w-full h-full rounded-2xl transition-transform duration-500 transform-style-3d ${
          isFlipped ? 'rotate-y-180' : 'group-hover:scale-[1.03] group-active:scale-[0.98]'
        }`}
      >
        {/* =========================================================================
            BACK FACE: When card is HIDDEN (Facing the user initially)
            ========================================================================= */}
        <div
          className={`absolute inset-0 w-full h-full rounded-2xl p-3 sm:p-4 backface-hidden border flex flex-col justify-between overflow-hidden shadow-md transition-colors ${
            disabled
              ? 'bg-card/70 border-border/60'
              : 'bg-linear-to-br from-card via-[#09221b] to-card border-emerald-500/30 group-hover:border-emerald-400 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.25)]'
          }`}
        >
          {/* Subtle Cyber Matrix Blueprint Pattern */}
          <div
            className="absolute inset-0 opacity-[0.08] text-emerald-400 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          />

          {/* Top Mini Tag */}
          <div className="flex items-center justify-between text-[10px] font-mono font-bold text-muted-foreground/60 z-10">
            <span>0x{index < 9 ? `0${index + 1}` : index + 1}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 group-hover:bg-emerald-400" />
          </div>

          {/* Center Emblem */}
          <div className="relative z-10 flex flex-col items-center justify-center my-auto space-y-1.5">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shadow-xs group-hover:scale-110 group-hover:border-emerald-400/50 transition-all">
              <Cpu size={22} className="group-hover:rotate-12 transition-transform" />
            </div>
            <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-emerald-600 dark:text-emerald-400/80">
              EVM
            </span>
          </div>

          {/* Bottom Card Footer */}
          <div className="text-center text-[9px] font-bold uppercase tracking-wider text-muted-foreground/50 z-10">
            <span>Tap to Flip</span>
          </div>
        </div>

        {/* =========================================================================
            FRONT FACE: When card is FLIPPED / MATCHED (Rotated 180deg)
            ========================================================================= */}
        <div
          className={`absolute inset-0 w-full h-full rounded-2xl p-3 sm:p-4 rotate-y-180 backface-hidden border flex flex-col justify-between overflow-hidden shadow-lg transition-all ${
            isMatched
              ? 'bg-linear-to-br from-emerald-950/90 via-card to-card border-emerald-500 shadow-[0_0_24px_rgba(16,185,129,0.3)] ring-1 ring-emerald-500/50'
              : 'bg-card border-amber-500/60 shadow-[0_0_16px_rgba(245,158,11,0.2)]'
          }`}
        >
          {/* Card Header: Category & Role Badge */}
          <div className="flex items-center justify-between gap-1 z-10">
            <span
              className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                isMatched
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
              }`}
            >
              {card.category}
            </span>

            {isMatched ? (
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-emerald-950 flex items-center justify-center text-xs font-black shadow-xs">
                <Check size={12} strokeWidth={3} />
              </span>
            ) : (
              <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase">
                {card.role}
              </span>
            )}
          </div>

          {/* Center Text (Concept or Definition) */}
          <div className="my-auto text-center space-y-1 z-10 px-1">
            <p
              className={`font-black tracking-tight leading-snug line-clamp-3 transition-colors ${
                card.role === 'concept'
                  ? 'text-sm sm:text-base text-foreground font-sans'
                  : 'text-xs sm:text-sm text-foreground/90 font-medium'
              }`}
            >
              {card.text}
            </p>
            <span className="text-[10px] font-semibold text-muted-foreground block">
              {card.label}
            </span>
          </div>

          {/* Bottom Card Footer */}
          <div className="flex items-center justify-between text-[9px] font-mono text-muted-foreground pt-1 border-t border-border/40 z-10">
            <span className="capitalize">{card.role}</span>
            {isMatched && (
              <span className="font-bold text-emerald-400 flex items-center gap-0.5">
                <Sparkles size={9} />
                <span>MATCHED</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MemoryCard;
