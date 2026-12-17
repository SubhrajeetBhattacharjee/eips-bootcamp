import { ActivityItem } from '../../lib/dashboard';
import { User, Users, Star, ShieldCheck } from 'lucide-react';

const iconConfig: Record<ActivityItem['icon'], { icon: React.ReactNode; bg: string }> = {
  profile: {
    icon: <User size={15} />,
    bg: 'bg-[#075945]/10 text-[#075945] border-[#075945]/20',
  },
  referral: {
    icon: <Users size={15} />,
    bg: 'bg-[#7c3aed]/10 text-[#7c3aed] border-[#7c3aed]/20',
  },
  xp: {
    icon: <Star size={15} />,
    bg: 'bg-[#075945]/10 text-[#075945] border-[#075945]/20',
  },
  cap: {
    icon: <ShieldCheck size={15} />,
    bg: 'bg-[#d97706]/10 text-[#d97706] border-[#d97706]/20',
  },
};

export function ActivityFeed({ activities }: { activities: ActivityItem[] }) {
  return (
    <div className="bg-card text-card-foreground border-2 border-[#dcdad3] dark:border-white/15 rounded-2xl p-5 sm:p-6 flex flex-col h-full shadow-[4px_4px_0px_#0e7955] dark:shadow-[4px_4px_0px_rgba(97,217,185,0.25)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-foreground font-bold text-base">Recent Activity</h3>
        <button className="text-[#075945] dark:text-[#61d9b9] text-xs font-bold hover:underline transition-colors">
          View All
        </button>
      </div>

      <ul className="space-y-3.5">
        {activities.length > 0 ? (
          activities.map((item) => {
          const { icon, bg } = iconConfig[item.icon] || iconConfig['xp'];
          return (
            <li key={item.id} className="flex items-start gap-3">
              <div className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 mt-0.5 ${bg}`}>
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-foreground text-sm font-semibold leading-tight">{item.title}</p>
                  <span className="text-muted-foreground text-[10px] font-medium flex-shrink-0 mt-0.5">{item.time}</span>
                </div>
                <p className="text-muted-foreground text-xs mt-0.5 leading-relaxed">{item.description}</p>
              </div>
            </li>
          );
        })
        ) : (
          <li className="text-center text-muted-foreground text-xs py-6">No recent activity</li>
        )}
      </ul>
    </div>
  );
}

export default ActivityFeed;
