'use server';

import { auth } from '@/app/lib/auth';
import { headers } from 'next/headers';
import {
  getUserCoinBalance as getBalance,
  getUserCoinHistory as getHistory,
  getUserInventory as getInventory,
  equipInventoryItem as equipItem,
  type CoinOperationResult,
} from '@/app/lib/coins';
import { InventoryItemType } from '@prisma/client';

export async function getUserCoinBalanceAction(): Promise<number> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) return 0;
    return await getBalance(session.user.id);
  } catch (error) {
    console.error('Failed to get coin balance:', error);
    return 0;
  }
}

export async function getUserCoinHistoryAction(limit: number = 20) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) return [];
    return await getHistory(session.user.id, limit);
  } catch (error) {
    console.error('Failed to get coin history:', error);
    return [];
  }
}

export async function getUserInventoryAction() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) return [];
    return await getInventory(session.user.id);
  } catch (error) {
    console.error('Failed to get inventory:', error);
    return [];
  }
}

export async function equipItemAction(itemId: string, itemType: InventoryItemType) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) return { success: false, error: 'Unauthorized' };
    return await equipItem(session.user.id, itemId, itemType);
  } catch (error: any) {
    console.error('Failed to equip item:', error);
    return { success: false, error: error?.message || 'Failed to equip item' };
  }
}

const FAUCET_DAILY_AMOUNT = 100;

export async function topUpCoinsAction(packageId: string): Promise<CoinOperationResult> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) return { success: false, error: 'Unauthorized' };

    const userId = session.user.id;

    // Paid top-up packages require a verified payment settlement (not direct server-action minting)
    if (packageId !== 'faucet') {
      return {
        success: false,
        error: 'Verified coin checkout is coming soon. Please earn coins through quizzes and arcade games for now.',
      };
    }

    // Faucet is strictly disabled in production and rate-limited to once per 24h in local dev
    if (process.env.NODE_ENV === 'production') {
      return {
        success: false,
        error: 'Test coin faucet is disabled in production.',
      };
    }

    const { prisma } = await import('@/app/lib/prisma');
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentClaim = await prisma.coinTransaction.findFirst({
      where: {
        userId,
        category: 'TOPUP',
        reason: 'Top-Up: Student Test Faucet',
        createdAt: { gte: oneDayAgo },
      },
    });

    if (recentClaim) {
      return {
        success: false,
        error: 'Test faucet already claimed within the last 24 hours.',
      };
    }

    const { creditCoins } = await import('@/app/lib/coins');
    return await creditCoins(
      userId,
      FAUCET_DAILY_AMOUNT,
      'Top-Up: Student Test Faucet',
      'TOPUP'
    );
  } catch (error: any) {
    console.error('Failed to top up coins:', error);
    return { success: false, error: error?.message || 'Top-up failed' };
  }
}
