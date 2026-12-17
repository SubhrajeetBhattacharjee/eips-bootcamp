'use client';

import { Bell, Search, Menu, FileText, BookOpen, Flame } from 'lucide-react';
import { useSession, signOut } from '@/app/lib/auth-client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from '../ThemeToggle';
import { useState, useEffect, useRef } from 'react';
import { getUserTotalXp, getUserCoinBalance, getRecentNotifications, type AppNotification } from '@/app/actions/topbar';
import { useDisconnect } from 'wagmi';
import { toast } from 'sonner';

interface TopbarProps {
  onMobileMenuOpen: () => void;
}

export function Topbar({ onMobileMenuOpen }: TopbarProps) {
  const { data: session } = useSession();
  const user = session?.user;
  const router = useRouter();
  const { disconnect } = useDisconnect();

  const [xp, setXp] = useState<number>(0);
  const [coins, setCoins] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [modules, setModules] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [clearedAt, setClearedAt] = useState<number>(0);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const userId = user?.id;

  useEffect(() => {
    const storageKey = userId ? `notificationsClearedAt_${userId}` : 'notificationsClearedAt';
    const dismissedKey = userId ? `dismissedNotifications_${userId}` : 'dismissedNotifications';

    try {
      const saved = localStorage.getItem(storageKey) || localStorage.getItem('notificationsClearedAt');
      if (saved) setClearedAt(parseInt(saved, 10) || 0);

      const savedDismissed = localStorage.getItem(dismissedKey);
      if (savedDismissed) {
        const parsed = JSON.parse(savedDismissed);
        if (Array.isArray(parsed)) setDismissedIds(parsed.map(String));
      }
    } catch {
      // Ignore storage errors
    }

    if (userId) {
      // Initial fetch
      getUserTotalXp().then(setXp);
      getUserCoinBalance().then(setCoins);
      getRecentNotifications().then(setNotifications);

      // Refresh XP & Coins only while tab is visible (60s interval + focus refresh)
      const refreshBalances = () => {
        if (typeof document !== 'undefined' && document.hidden) return;
        getUserTotalXp().then(setXp);
        getUserCoinBalance().then(setCoins);
      };

      const intervalId = setInterval(refreshBalances, 60000);
      window.addEventListener('focus', refreshBalances);

      return () => {
        clearInterval(intervalId);
        window.removeEventListener('focus', refreshBalances);
      };
    }
  }, [userId]);

  useEffect(() => {
    if (!userId || (!isSearchFocused && !isMobileSearchOpen) || modules.length > 0) return;
    fetch(`/api/bootcamp/modules?userId=${userId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setModules(data);
      })
      .catch(console.error);
  }, [userId, isSearchFocused, isMobileSearchOpen, modules.length]);

  const activeNotifications = notifications.filter(
    (n) => !dismissedIds.includes(n.id) && new Date(n.createdAt).getTime() > clearedAt
  );

  const handleClearNotifications = () => {
    const maxTime = notifications.reduce((max, n) => {
      const t = new Date(n.createdAt).getTime();
      return t > max ? t : max;
    }, Date.now());

    const nextDismissed = Array.from(new Set([...dismissedIds, ...notifications.map((n) => n.id)]));

    setClearedAt(maxTime);
    setDismissedIds(nextDismissed);

    try {
      const storageKey = userId ? `notificationsClearedAt_${userId}` : 'notificationsClearedAt';
      const dismissedKey = userId ? `dismissedNotifications_${userId}` : 'dismissedNotifications';
      localStorage.setItem(storageKey, maxTime.toString());
      localStorage.setItem('notificationsClearedAt', maxTime.toString());
      localStorage.setItem(dismissedKey, JSON.stringify(nextDismissed));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      router.push(`/dashboard/marketplace?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchFocused(false);
    }
  };

  const searchResults = searchQuery.trim() 
    ? modules.filter(m => 
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        m.description.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Detect outside clicks
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsMobileSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const userDisplayName = (user?.name && user.name.toLowerCase() !== 'learner' && user.name.toLowerCase() !== 'explorer') 
    ? user.name 
    : (user?.email ? user.email.split('@')[0] : 'Student');
  const userRole = (user as any)?.role ? String((user as any).role) : 'STUDENT';
  const playerLevel = Math.floor(Math.sqrt((xp || 0) / 100)) + 1;

  return (
    <header className="sticky top-0 z-30 h-[64px] bg-[#fcfbf7] dark:bg-[#0d1f1a] border-b-2 border-[#e5e7eb] dark:border-white/15 flex items-center px-4 lg:px-6 gap-4">
      {/* Mobile hamburger */}
      <button
        onClick={onMobileMenuOpen}
        className="lg:hidden text-muted-foreground hover:text-foreground transition-colors p-1"
      >
        <Menu size={20} />
      </button>

      {/* Search */}
      <div 
        ref={searchContainerRef}
        className="flex-1 max-w-[500px] relative"
        onClick={() => setIsMobileSearchOpen(true)}
      >
        <div className="relative group">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary dark:group-focus-within:text-emerald-400 transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
            placeholder="Search courses, modules, topics... (Press Enter)"
            className="w-full bg-card/90 border border-border rounded-xl pl-9 pr-8 py-2 lg:pr-16 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary dark:focus:border-emerald-400 focus:bg-card focus:shadow-xs transition-all duration-200"
          />
          <div className="hidden lg:flex absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-0.5 pointer-events-none">
            <kbd className="text-[10px] text-muted-foreground bg-muted border border-border rounded px-1.5 py-0.5 font-mono group-focus-within:border-primary/40 group-focus-within:text-primary transition-colors">↵</kbd>
          </div>
        </div>

        {/* Search Dropdown */}
        {isSearchFocused && searchQuery.trim().length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-card border-2 border-[#d8d6ce] dark:border-white/20 rounded-xl shadow-[5px_5px_0px_#0e7955] overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
            {searchResults.length > 0 ? (
              <div>
                <div className="px-3 py-2 text-xs font-semibold text-primary dark:text-emerald-400 bg-muted flex items-center gap-2">
                  <BookOpen size={12} />
                  Courses & Modules
                </div>
                {searchResults.map(module => (
                  <Link 
                    key={module.id}
                    href={module.isSubscribed ? `/dashboard/my-modules?moduleId=${module.id}` : `/dashboard/checkout?moduleId=${module.id}`}
                    className="flex flex-col px-4 py-3 hover:bg-accent transition-colors border-b border-border last:border-0 group"
                    onClick={() => {
                      setSearchQuery("");
                      setIsSearchFocused(false);
                    }}
                  >
                    <span className="text-sm font-semibold text-foreground group-hover:text-primary dark:group-hover:text-emerald-400 transition-colors">{module.title}</span>
                    <span className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{module.description}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                No results found for "{searchQuery}"
              </div>
            )}
          </div>
        )}
      </div>

      <div className={`
        ml-auto flex items-center gap-3 relative
        ${isMobileSearchOpen ? "hidden lg:flex" : "flex"}
        `}
      >
        <ThemeToggle />
        {/* Notification bell */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`relative p-2 transition-all duration-200 border rounded-xl cursor-pointer ${showNotifications ? 'bg-primary/10 text-primary border-primary/30' : 'text-muted-foreground hover:text-foreground bg-card hover:bg-accent border-border shadow-xs'}`}
          >
            <Bell size={17} />
            {activeNotifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-primary dark:bg-emerald-500 text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center min-w-[18px] min-h-[18px]">
                {activeNotifications.length}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-card border-2 border-[#d8d6ce] dark:border-white/20 rounded-xl shadow-[5px_5px_0px_#0e7955] z-50 flex flex-col overflow-hidden animate-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-3 border-b border-border bg-muted flex justify-between items-center">
                <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
                {activeNotifications.length > 0 && (
                  <button 
                    onClick={handleClearNotifications}
                    className="text-xs text-primary dark:text-emerald-400 hover:underline font-semibold transition-colors cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <div className="flex flex-col max-h-96 overflow-y-auto">
                {activeNotifications.length === 0 ? (
                  <div className="p-4 text-center text-sm text-muted-foreground">No new notifications</div>
                ) : (
                  activeNotifications.map((n) => {
                    const isQuiz = n.type === 'QUIZ';
                    const isAssn = n.type === 'ASSIGNMENT';

                    const inner = (
                      <div className="p-3 border-b border-border hover:bg-accent transition-colors flex gap-3 items-start">
                        <div
                          className={`mt-0.5 p-1.5 rounded-md ${
                            isQuiz
                              ? 'bg-amber-500/15 text-amber-500'
                              : isAssn
                              ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                              : 'bg-primary/10 text-primary dark:text-emerald-400'
                          }`}
                        >
                          {isQuiz ? <Flame size={14} className="fill-amber-500" /> : isAssn ? <FileText size={14} /> : <BookOpen size={14} />}
                        </div>
                        <div className="flex flex-col flex-1">
                          <p className="text-sm font-medium text-foreground leading-snug">{n.title}</p>
                          <span className="text-[10px] text-muted-foreground mt-1">
                            {new Date(n.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    );

                    if (n.link) {
                      return (
                        <Link key={n.id} href={n.link} onClick={() => setShowNotifications(false)}>
                          {inner}
                        </Link>
                      );
                    }
                    return <div key={n.id}>{inner}</div>;
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Player Level Badge */}
        <div className="hidden md:flex items-center gap-1.5 bg-muted/60 border border-border rounded-full px-2.5 py-1 shadow-xs whitespace-nowrap shrink-0" title={`Player Level ${playerLevel}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">LVL</span>
          <span className="text-foreground font-black text-xs">{playerLevel}</span>
        </div>

        {/* ETHShala Coin (ESHC) Pill */}
        <Link 
          href="/dashboard/wallet" 
          className="flex items-center gap-1.5 bg-[#ffd359] hover:bg-[#f8bd36] border border-[#111]/20 rounded-full px-3 py-1 shadow-xs transition-all cursor-pointer group/coin whitespace-nowrap shrink-0"
          title="ETHShala Coin Balance (Click to view Wallet)"
        >
          <span className="w-2 h-2 rounded-full bg-[#064a3a] group-hover/coin:scale-110 transition-transform" />
          <span className="text-[#111] text-[10px] font-black uppercase tracking-wider">ESHC</span>
          <span className="text-[#111] font-black text-sm">{coins.toLocaleString()}</span>
        </Link>

        {/* XP Badge */}
        <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-full px-3 py-1 shadow-xs whitespace-nowrap shrink-0">
          <span className="text-primary dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider">XP</span>
          <span className="text-primary dark:text-emerald-400 font-bold text-sm">{xp.toLocaleString()}</span>
        </div>

        {/* User info + Profile button */}
        <div className="flex items-center gap-2.5 relative group cursor-pointer ml-1 shrink-0">
          <div className="hidden sm:flex flex-col items-end whitespace-nowrap">
            <span className="text-foreground text-sm font-semibold leading-none">
              {userDisplayName}
            </span>
            <span className="text-primary dark:text-emerald-400 text-[10px] mt-1 font-bold tracking-wide uppercase">{userRole}</span>
          </div>
          <Link href="/dashboard/profile" className="w-9 h-9 rounded-full ring-2 ring-primary/30 overflow-hidden bg-primary/10 flex items-center justify-center hover:ring-primary transition-all">
            {user?.image ? (
              <img src={user.image} alt="Avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary dark:text-emerald-400 text-sm font-bold">{userDisplayName.charAt(0).toUpperCase()}</span>
            )}
          </Link>
          <div className="absolute right-0 top-full mt-2 w-48 bg-card border-2 border-[#d8d6ce] dark:border-white/20 rounded-xl shadow-[5px_5px_0px_#0e7955] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 flex flex-col p-2">
            <Link href="/dashboard/profile" className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-colors text-left">
              Profile
            </Link>
            <button 
              onClick={async () => {
                disconnect();
                const { error } = await signOut();
                if (error) {
                  toast.error("Sign out failed: " + error.message);
                } else {
                  window.location.href = '/sign-in';
                }
              }}
              className="px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-500/10 rounded-lg transition-colors text-left w-full mt-1 cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
