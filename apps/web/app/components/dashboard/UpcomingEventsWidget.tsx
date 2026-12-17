'use client';

import { Calendar, Video } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSession } from '@/app/lib/auth-client';

export function UpcomingEventsWidget() {
  const { data: session } = useSession();
  const user = session?.user;
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    
    fetch(`/api/events/upcoming?userId=${user.id}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setEvents(data);
        } else {
          setEvents([]);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user?.id]);

  return (
    <div className="bg-card text-card-foreground border-2 border-[#dcdad3] dark:border-white/15 rounded-2xl p-5 sm:p-6 flex flex-col h-full relative overflow-hidden shadow-[4px_4px_0px_#0e7955] dark:shadow-[4px_4px_0px_rgba(97,217,185,0.25)]">
      <div className="flex items-center justify-between mb-4 relative z-10">
        <h3 className="text-foreground font-bold text-base flex items-center gap-2">
          <Video size={16} className="text-[#075945] dark:text-[#61d9b9]" />
          Upcoming Events
        </h3>
      </div>

      <div className="flex-1 flex flex-col justify-center relative z-10">
        {loading ? (
          <div className="flex items-center justify-center py-6">
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-[#075945] dark:border-[#61d9b9] border-opacity-70"></div>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-[#f7f8f2] dark:bg-[#06100e] border border-border rounded-xl p-6 text-center">
            <Calendar size={20} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-foreground font-bold text-sm">No scheduled events</p>
            <p className="text-muted-foreground text-xs mt-1">Events for your subscribed modules will appear here</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {events.slice(0, 3).map((event) => (
              <div key={event.id} className="bg-[#f7f8f2] dark:bg-[#06100e] border border-border rounded-xl p-3 flex flex-col gap-2 hover:border-[#075945]/40 transition-colors">
                <div className="flex justify-between items-start">
                  <h4 className="text-sm font-semibold text-foreground truncate pr-2">{event.title}</h4>
                  <span className="text-[9px] uppercase font-bold tracking-wider text-[#111] bg-[#ffd359] px-2 py-0.5 rounded-full flex-shrink-0">
                    {event.module?.title || 'General'}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-xs font-semibold text-[#075945] dark:text-[#61d9b9] flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(event.date).toLocaleDateString()} {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <a href={event.link} target="_blank" rel="noreferrer" className="text-[10px] font-bold text-white bg-[#064a3a] hover:bg-[#043328] dark:bg-[#61d9b9] dark:text-[#06100e] px-2.5 py-1 rounded-lg transition-colors shadow-xs">
                    JOIN
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
