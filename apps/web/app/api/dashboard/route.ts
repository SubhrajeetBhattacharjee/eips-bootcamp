import { auth } from '@/app/lib/auth';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { getDashboardData } from '@/app/lib/dashboard';

export async function GET() {
  try {
    let sessionUserId: string | undefined;
    try {
      const session = await auth.api.getSession({ headers: await headers() });
      sessionUserId = session?.user?.id;
    } catch (authErr) {
      console.warn('Session check warning in /api/dashboard:', authErr);
    }

    if (!sessionUserId) {
      return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
    }

    const dashboard = await getDashboardData(sessionUserId);
    return NextResponse.json(dashboard);
  } catch (error: any) {
    console.error('Dashboard API Error:', error);
    return NextResponse.json(
      { message: error?.message || 'Internal Server Error' },
      { status: 500 },
    );
  }
}
