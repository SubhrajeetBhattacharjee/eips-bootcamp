import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/app/lib/auth';
import { prisma } from '@/app/lib/prisma';

export interface CohortWeekPreview {
  week: number;
  title: string;
  summary: string;
  isPreview: boolean;
}

export interface CohortWeekFull extends CohortWeekPreview {
  sessions: {
    title: string;
    schedule: string;
    format: string;
    resourceLabel: string;
  }[];
}

const COHORT_PREVIEW = {
  id: 'ethshala-genesis-cohort-01',
  badge: 'Live Cohort Program',
  title: 'ETHShala Protocol Builders Cohort',
  subtitle:
    'A structured 6-week mentor-guided cohort covering EVM internals, EIPs, smart contract security, and production protocol architecture.',
  duration: '6 Weeks',
  format: 'Live Workshops + Mentor Code Reviews',
  seatLimit: '30 Builders per Cohort',
  highlights: [
    'Weekly live engineering sessions and architecture breakdowns',
    'Direct code feedback and capstone review from mentors',
    'Dedicated Discord cohort channel and office hours',
    'Verified on-chain completion credential upon graduation',
  ],
  previewSyllabus: [
    {
      week: 1,
      title: 'Execution Layer & EVM Internals (Free Preview)',
      summary:
        'Explore state transitions, gas metering, transaction lifecycles, and bytecode execution step by step.',
      isPreview: true,
    },
    {
      week: 2,
      title: 'EIP & ERC Standards in Practice',
      summary:
        'Analyze ERC-20, ERC-721, ERC-4337 Account Abstraction, and EIP-4844 blob space with real case studies.',
      isPreview: false,
    },
    {
      week: 3,
      title: 'Smart Contract Security & Threat Modeling',
      summary:
        'Reentrancy, signature replay protection, access control invariants, and Foundry fuzz testing.',
      isPreview: false,
    },
  ] satisfies CohortWeekPreview[],
};

const FULL_COHORT_CURRICULUM: CohortWeekFull[] = [
  {
    week: 1,
    title: 'Execution Layer & EVM Internals',
    summary:
      'Explore state transitions, gas metering, transaction lifecycles, and bytecode execution step by step.',
    isPreview: true,
    sessions: [
      {
        title: 'Session 1.1: Ethereum State Trie & EVM Stack/Memory/Storage',
        schedule: 'Tuesday · 7:00 PM IST',
        format: 'Live Workshop (90 mins)',
        resourceLabel: 'Cohort Workbook & Opcode Sheet',
      },
      {
        title: 'Office Hours: Debugging Transactions with Foundry Trace',
        schedule: 'Thursday · 7:00 PM IST',
        format: 'Mentor Lab & Q&A',
        resourceLabel: 'Trace Exercise Repo',
      },
    ],
  },
  {
    week: 2,
    title: 'EIP & ERC Standards in Practice',
    summary:
      'Analyze ERC-20, ERC-721, ERC-4337 Account Abstraction, and EIP-4844 blob space with real case studies.',
    isPreview: false,
    sessions: [
      {
        title: 'Session 2.1: Writing & Reviewing EIP Specifications',
        schedule: 'Tuesday · 7:00 PM IST',
        format: 'Live Workshop (90 mins)',
        resourceLabel: 'EIP Anatomy Guide',
      },
      {
        title: 'Session 2.2: ERC-4337 UserOperations & Paymasters',
        schedule: 'Friday · 7:00 PM IST',
        format: 'Hands-on Walkthrough',
        resourceLabel: 'AA Reference Contracts',
      },
    ],
  },
  {
    week: 3,
    title: 'Smart Contract Security & Threat Modeling',
    summary:
      'Reentrancy, signature replay protection, access control invariants, and Foundry fuzz testing.',
    isPreview: false,
    sessions: [
      {
        title: 'Session 3.1: Auditing Common Solidity & Signature Bugs',
        schedule: 'Tuesday · 7:00 PM IST',
        format: 'Security Review Session',
        resourceLabel: 'Audit Checklist & CTF Pack',
      },
      {
        title: 'Session 3.2: Invariant & Stateful Fuzz Testing in Foundry',
        schedule: 'Friday · 7:00 PM IST',
        format: 'Live Coding Session',
        resourceLabel: 'Foundry Test Templates',
      },
    ],
  },
  {
    week: 4,
    title: 'Layer 2 Rollups & Data Availability',
    summary:
      'Deep dive into Optimistic vs ZK rollups, EIP-4844 blobs, state roots, and bridge security.',
    isPreview: false,
    sessions: [
      {
        title: 'Session 4.1: Rollup Settlement & KZG Commitments',
        schedule: 'Tuesday · 7:00 PM IST',
        format: 'Architecture Deep Dive',
        resourceLabel: 'L2 Rollup Notes',
      },
    ],
  },
  {
    week: 5,
    title: 'Consensus, Governance & Client Diversity',
    summary:
      'How AllCoreDevs coordinates protocol upgrades from EIP draft to mainnet fork.',
    isPreview: false,
    sessions: [
      {
        title: 'Session 5.1: Following AllCoreDevs & Consensus Specs',
        schedule: 'Tuesday · 7:00 PM IST',
        format: 'Governance Seminar',
        resourceLabel: 'ACD Reading List',
      },
    ],
  },
  {
    week: 6,
    title: 'Capstone Build & Demo Day',
    summary:
      'Ship a protocol-grade capstone project with live mentor grading and verified certification.',
    isPreview: false,
    sessions: [
      {
        title: 'Session 6.1: Cohort Capstone Presentations & Feedback',
        schedule: 'Saturday · 6:00 PM IST',
        format: 'Live Demo Day',
        resourceLabel: 'Capstone Submission Portal',
      },
    ],
  },
];

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const userId = session.user.id;
    const userRole = String((session.user as any).role || 'STUDENT').toUpperCase();

    // Server-side authorization check for paid cohort access
    const [cohortPass, cohortSubscription] = await Promise.all([
      prisma.verification.findFirst({
        where: {
          identifier: `cohort:access:${userId}`,
          expiresAt: { gt: new Date() },
        },
      }),
      prisma.moduleSubscription.findFirst({
        where: {
          userId,
          module: {
            category: { equals: 'Cohort', mode: 'insensitive' },
          },
        },
      }),
    ]);

    const hasAccess = userRole === 'ADMIN' || Boolean(cohortPass) || Boolean(cohortSubscription);

    // Strictly withhold full curriculum, live schedules, and resource links unless paid access is verified
    return NextResponse.json({
      hasAccess,
      subscriptionStatus: hasAccess ? 'ACTIVE' : 'SUBSCRIPTION_REQUIRED',
      preview: COHORT_PREVIEW,
      fullContent: hasAccess
        ? {
            curriculum: FULL_COHORT_CURRICULUM,
            officeHoursNote: 'Live mentor office hours unlock every Tuesday & Thursday at 7:00 PM IST.',
          }
        : null,
    });
  } catch (error) {
    console.error('Cohort API error:', error);
    return NextResponse.json({ error: 'Failed to load cohort details' }, { status: 500 });
  }
}
