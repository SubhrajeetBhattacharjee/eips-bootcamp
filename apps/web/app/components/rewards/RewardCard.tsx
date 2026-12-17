// apps/web/app/components/rewards/RewardCard.tsx

'use client';

import React, { useState } from 'react';
import { Reward } from '@/app/lib/rewards';

interface RewardCardProps {
  reward: Reward;
  onRedeem?: (rewardId: string) => void;
  isRedeemable?: boolean;
}

export const RewardCard: React.FC<RewardCardProps> = ({
  reward,
  onRedeem,
  isRedeemable = true,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const badgeColors: Record<string, { bg: string; text: string; border: string }> = {
    MERCH: { bg: 'bg-amber-500/20', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/30' },
    NFT: { bg: 'bg-purple-500/20', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-500/30' },
    ACCESS: { bg: 'bg-blue-500/20', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-500/30' },
    EXPERIENCE: { bg: 'bg-orange-500/20', text: 'text-orange-600 dark:text-orange-400', border: 'border-orange-500/30' },
    CERTIFICATE: { bg: 'bg-green-500/20', text: 'text-green-600 dark:text-green-400', border: 'border-green-500/30' },
  };

  const badgeStyle = badgeColors[reward.badge] || badgeColors.MERCH;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative h-full flex flex-col"
    >
      {/* Card */}
      <div className="relative h-full bg-card border-2 border-[#dcdad3] dark:border-white/15 group-hover:border-[#075945] dark:group-hover:border-[#61d9b9] rounded-2xl p-6 transition-all duration-200 flex flex-col shadow-[4px_4px_0px_#0e7955] dark:shadow-[4px_4px_0px_rgba(97,217,185,0.25)] group-hover:-translate-y-0.5 overflow-hidden">
        {/* Badge */}
        <div className={`relative inline-flex w-fit mb-4 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}>
          {reward.badge}
        </div>

        {/* Image/Icon Area */}
        <div className="relative mb-6 h-32 lg:h-36 flex items-center justify-center bg-[#f7f8f2] dark:bg-[#06100e] border border-border rounded-xl transition-all duration-200">
          <div className="text-5xl lg:text-6xl transition-transform duration-300 group-hover:scale-110">
            {reward.image}
          </div>
        </div>

        {/* Content */}
        <div className="relative flex-grow flex flex-col">
          <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors duration-300">
            {reward.title}
          </h3>

          <p className="text-sm text-muted-foreground mb-4 flex-grow leading-relaxed">
            {reward.description}
          </p>

          {/* Cost Section */}
          <div className="flex items-baseline gap-2 mb-4 pt-4 border-t border-border">
            <span className="text-2xl lg:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
              {reward.cost.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-muted-foreground uppercase">XP</span>
          </div>

          {/* Redeem Button */}
          <button
            type="button"
            onClick={() => onRedeem?.(reward.id)}
            disabled={!isRedeemable}
            className={`w-full py-3 rounded-xl font-bold uppercase text-xs tracking-wider transition-all duration-200 ${
              isRedeemable
                ? 'bg-[#064a3a] hover:bg-[#043328] dark:bg-[#61d9b9] dark:hover:bg-[#48d6b2] text-white dark:text-[#06100e] shadow-md hover:-translate-y-0.5 cursor-pointer'
                : 'bg-muted text-muted-foreground cursor-not-allowed opacity-50'
            }`}
          >
            {isRedeemable ? 'Redeem Reward' : 'Locked'}
          </button>
        </div>
      </div>
    </div>
  );
};
