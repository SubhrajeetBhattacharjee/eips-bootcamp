'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from '@/app/lib/auth-client';
import { DashboardShell } from '@/app/components/dashboard/DashboardShell';
import LoadingScreen from '@/app/components/ui/LoadingScreen';
import {
  GraduationCap,
  Lock,
  CheckCircle2,
  Calendar,
  Users,
  BookOpen,
  ShieldCheck,
  Clock,
  ArrowRight,
} from 'lucide-react';

interface CohortPreviewItem {
  week: number;
  title: string;
  summary: string;
  isPreview: boolean;
}

interface CohortFullWeek extends CohortPreviewItem {
  sessions: {
    title: string;
    schedule: string;
    format: string;
    resourceLabel: string;
  }[];
}

interface CohortResponse {
  hasAccess: boolean;
  subscriptionStatus: 'ACTIVE' | 'SUBSCRIPTION_REQUIRED';
  preview: {
    id: string;
    badge: string;
    title: string;
    subtitle: string;
    duration: string;
    format: string;
    seatLimit: string;
    highlights: string[];
    previewSyllabus: CohortPreviewItem[];
  };
  fullContent: {
    curriculum: CohortFullWeek[];
    officeHoursNote: string;
  } | null;
}

const LOCKED_WEEK_TEASERS = [
  { week: 2, label: 'Week 2 · EIP & ERC Standards in Practice' },
  { week: 3, label: 'Week 3 · Smart Contract Security & Fuzzing' },
  { week: 4, label: 'Week 4 · Layer 2 Rollups & Blob Space' },
  { week: 5, label: 'Week 5 · Consensus & Core Governance' },
  { week: 6, label: 'Week 6 · Capstone Build & Demo Day' },
];

export default function CohortPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [cohortData, setCohortData] = useState<CohortResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace('/sign-in');
      return;
    }

    let cancelled = false;
    fetch('/api/cohort', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Could not load cohort details');
        }
        return res.json();
      })
      .then((json: CohortResponse) => {
        if (!cancelled) setCohortData(json);
      })
      .catch((err: any) => {
        if (!cancelled) setError(err?.message || 'Unable to load cohort');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isPending, user, router]);

  if (isPending || loading) {
    return (
      <DashboardShell>
        <LoadingScreen text="Loading cohort..." fullScreen={false} />
      </DashboardShell>
    );
  }

  if (error || !cohortData) {
    return (
      <DashboardShell>
        <div className="max-w-3xl mx-auto py-16 text-center space-y-4">
          <h1 className="text-2xl font-black text-foreground">Unable to Load Cohort</h1>
          <p className="text-sm text-muted-foreground">{error || 'Please try again in a moment.'}</p>
        </div>
      </DashboardShell>
    );
  }

  const { hasAccess, preview, fullContent } = cohortData;

  return (
    <DashboardShell>
      <div className="max-w-6xl mx-auto space-y-10 pb-16">
        {/* SECTION 1: PUBLIC COHORT PREVIEW (Always Visible) */}
        <section className="rounded-2xl bg-card border-2 border-[#111] dark:border-white/20 p-6 sm:p-10 shadow-[5px_5px_0px_#0e7955]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ffd359] text-[#111] text-xs font-extrabold uppercase tracking-wider">
              <GraduationCap size={14} />
              <span>{preview.badge}</span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border ${
                hasAccess
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                  : 'bg-muted text-muted-foreground border-border'
              }`}
            >
              {hasAccess ? <CheckCircle2 size={13} /> : <Lock size={13} />}
              <span>{hasAccess ? 'Subscription Active' : 'Preview Mode'}</span>
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-foreground tracking-tight leading-[1.05]">
            {preview.title}
          </h1>

          <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed font-medium">
            {preview.subtitle}
          </p>

          {/* Key Metadata Pills */}
          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-mono">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-muted/50 border border-border text-foreground font-semibold">
              <Clock size={14} className="text-[#075945] dark:text-[#61d9b9]" />
              <span>{preview.duration}</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-muted/50 border border-border text-foreground font-semibold">
              <Calendar size={14} className="text-[#075945] dark:text-[#61d9b9]" />
              <span>{preview.format}</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-muted/50 border border-border text-foreground font-semibold">
              <Users size={14} className="text-[#075945] dark:text-[#61d9b9]" />
              <span>{preview.seatLimit}</span>
            </div>
          </div>

          {/* What's Included Preview */}
          <div className="mt-8 pt-6 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-4">
            {preview.highlights.map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-foreground font-medium">
                <CheckCircle2 size={16} className="text-[#075945] dark:text-[#61d9b9] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: FREE SAMPLE PREVIEW CURRICULUM */}
        <section className="space-y-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#075945] dark:text-[#61d9b9]">
              Cohort Preview Syllabus
            </p>
            <h2 className="text-2xl font-black text-foreground tracking-tight mt-1">
              Explore what you will build
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {preview.previewSyllabus.map((mod) => (
              <div
                key={mod.week}
                className="rounded-2xl bg-card border-2 border-[#dcdad3] dark:border-white/15 p-5 shadow-[4px_4px_0px_#0e7955] flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono font-black text-[#075945] dark:text-[#61d9b9]">
                      WEEK 0{mod.week}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        mod.isPreview
                          ? 'bg-[#d8f0dd] text-[#075945]'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {mod.isPreview ? 'Free Preview' : 'Cohort Pass'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-foreground leading-snug">{mod.title}</h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{mod.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3: SCROLL-DOWN GATED FULL COHORT ACCESS */}
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
            <div>
              <h2 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
                <BookOpen size={20} className="text-[#075945] dark:text-[#61d9b9]" />
                <span>Full Cohort Sessions, Office Hours &amp; Resources</span>
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                {hasAccess
                  ? fullContent?.officeHoursNote
                  : 'Scroll checkpoint: an active paid cohort pass is required to unlock full sessions and live links.'}
              </p>
            </div>
          </div>

          {hasAccess && fullContent ? (
            <div className="space-y-4">
              {fullContent.curriculum.map((week) => (
                <div
                  key={week.week}
                  className="rounded-2xl bg-card border-2 border-[#dcdad3] dark:border-white/15 p-6 shadow-[4px_4px_0px_#0e7955] space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono font-black text-[#075945] dark:text-[#61d9b9]">
                        WEEK 0{week.week}
                      </span>
                      <h3 className="text-lg font-black text-foreground">{week.title}</h3>
                    </div>
                    <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      Unlocked
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{week.summary}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    {week.sessions.map((s) => (
                      <div
                        key={s.title}
                        className="p-4 rounded-xl bg-muted/40 border border-border space-y-1.5"
                      >
                        <p className="text-sm font-bold text-foreground">{s.title}</p>
                        <p className="text-xs font-mono text-[#075945] dark:text-[#61d9b9]">
                          {s.schedule} · {s.format}
                        </p>
                        <p className="text-xs text-muted-foreground">Materials: {s.resourceLabel}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* SERVER-ENFORCED PAYWALL GATE (Full content is never sent until paid pass is active) */
            <div className="relative rounded-2xl border-2 border-[#111] dark:border-white/20 bg-card overflow-hidden shadow-[6px_6px_0px_#f8bd36]">
              {/* Structural preview skeleton behind paywall notice */}
              <div className="p-6 sm:p-8 space-y-3 opacity-35 select-none pointer-events-none" aria-hidden="true">
                {LOCKED_WEEK_TEASERS.map((teaser) => (
                  <div
                    key={teaser.week}
                    className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/40"
                  >
                    <span className="font-mono text-sm font-bold text-foreground">{teaser.label}</span>
                    <Lock size={15} />
                  </div>
                ))}
              </div>

              {/* Paywall Overlay Card */}
              <div className="border-t-2 border-[#111] dark:border-white/20 bg-[#f7f8f2] dark:bg-[#0a1a16] p-6 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ffd359] text-[#111] text-[11px] font-black uppercase tracking-wider">
                    <Lock size={12} />
                    <span>Paid Cohort Subscription Required</span>
                  </div>
                  <h3 className="text-2xl font-black text-foreground tracking-tight">
                    Unlock Full Cohort Sessions &amp; Live Mentorship
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    You have reached the end of the free preview. Access to live workshops, weekly code reviews,
                    mentor office hours, and the full 6-week cohort curriculum requires a paid Cohort Pass
                    (subscription checkout is being finalized and will launch here soon).
                  </p>
                  <div className="flex items-center gap-2 text-xs font-mono text-[#075945] dark:text-[#61d9b9] pt-1">
                    <ShieldCheck size={14} />
                    <span>Server-verified access · Individual courses remain separate in Course Catalog</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <span className="px-5 py-3 rounded-xl bg-[#064a3a] text-white text-xs sm:text-sm font-bold shadow-md inline-flex items-center gap-2">
                    <Lock size={14} />
                    <span>Cohort Pass Launching Soon</span>
                  </span>
                  <Link
                    href="/dashboard/marketplace"
                    className="px-5 py-3 rounded-xl bg-card hover:bg-muted border-2 border-[#dcdad3] dark:border-white/20 text-foreground text-xs sm:text-sm font-bold transition-colors inline-flex items-center gap-2"
                  >
                    <span>Browse Courses</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
