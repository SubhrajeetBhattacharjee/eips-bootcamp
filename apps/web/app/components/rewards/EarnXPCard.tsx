// apps/web/app/components/rewards/EarnXPCard.tsx

'use client';

import React from 'react';

interface XPActivity {
  activity: string;
  xpValue: number;
  emoji: string;
}

const XP_ACTIVITIES: XPActivity[] = [
  { activity: 'Refer a friend', xpValue: 50, emoji: '👥' },
  { activity: 'Complete a module', xpValue: 100, emoji: '📚' },
  { activity: 'Submit an assignment', xpValue: 150, emoji: '📝' },
  { activity: 'Attend a live session', xpValue: 100, emoji: '🎤' },
  { activity: 'Community contribution', xpValue: 200, emoji: '🤝' },
];

export const EarnXPCard: React.FC = () => {
  return (
    <div className="relative">
      {/* Card */}
      <div className="relative bg-card border-2 border-[#dcdad3] dark:border-white/15 rounded-2xl p-8 shadow-[4px_4px_0px_#0e7955] dark:shadow-[4px_4px_0px_rgba(97,217,185,0.25)]">

        {/* Title */}
        <h3 className="text-lg font-bold text-foreground mb-6">How to Earn More XP</h3>

        {/* Activities List */}
        <div className="space-y-3 mb-6">
          {XP_ACTIVITIES.map((activity, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 rounded-lg bg-card border border-primary/10 hover:border-primary/30 hover:bg-muted transition-all duration-200"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">
                  {activity.emoji}
                </span>
                <span className="text-sm text-foreground">
                  {activity.activity}
                </span>
              </div>
              <span className="text-emerald-400 font-bold text-sm">
                +{activity.xpValue} XP
              </span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};