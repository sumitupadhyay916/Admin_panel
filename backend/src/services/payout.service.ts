import prisma from '@/config/database';
import { ApiError } from '@/middleware/errorHandler';
import type { CreatePayoutRequest, ProcessPayoutRequest, PayoutQueryParams } from '@/types';
import { buildPaginationMeta } from '@/utils/response';

/**
 * Get all payouts with pagination and filters
 */
export const getPayouts = async (params: PayoutQueryParams) => {
  const { page = 1, limit = 10, status, sellerId, sortBy = 'requestedAt', sortOrder = 'desc' } = params;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {};

  if (status) {
    where.status = status;
  }

  if (sellerId) {
    where.sellerId = sellerId;
  }

  // Get total count
  const total = await prisma.payout.count({ where });

  // Get payouts
  const payouts = await prisma.payout.findMany({
    where,
    skip,
    take: limit,
    orderBy: {
      [sortBy]: sortOrder,
    },
    include: {
      seller: {
        select: {
          id: true,
          businessName: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  return {
    payouts,
    meta: buildPaginationMeta(page, limit, total),
  };
};

/**
 * Get payout by ID
 */
export const getPayoutById = async (id: string) => {
  const payout = await prisma.payout.findUnique({
    where: { id },
    include: {
      seller: {
        select: {
          id: true,
          businessName: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!payout) {
    throw new ApiError('Payout not found', 404);
  }

  return payout;
};

/**
 * Create a new payout request
 */
export const createPayout = async (data: CreatePayoutRequest) => {
  const { sellerId, amount, paymentMethod, accountDetails } = data;

  // Get seller
  const seller = await prisma.seller.findUnique({
    where: { id: sellerId },
  });

  if (!seller) {
    throw new ApiError('Seller not found', 404);
  }

  // Check if seller has sufficient balance
  if (seller.availableBalance < amount) {
    throw new ApiError('Insufficient available balance', 400);
  }

  // Get platform settings for minimum payout
  const settings = await prisma.platformSettings.findFirst();
  const minPayoutAmount = settings?.minPayoutAmount || 1000;

  if (amount < minPayoutAmount) {
    throw new ApiError(`Minimum payout amount is ${minPayoutAmount}`, 400);
  }

  // Calculate commission deduction
  const commissionDeduction = amount * (seller.commissionRate / 100);
  const finalAmount = amount - commissionDeduction;

  // Create payout with transaction
  const payout = await prisma.$transaction(async (tx) => {
    // Update seller balances
    await tx.seller.update({
      where: { id: sellerId },
      data: {
        availableBalance: { decrement: amount },
        pendingBalance: { increment: amount },
      },
    });

    // Create payout request
    const newPayout = await tx.payout.create({
      data: {
        sellerId,
        amount,
        commissionDeduction,
        finalAmount,
        status: 'pending',
        paymentMethod,
        accountDetails,
      },
    });

    return newPayout;
  });

  return payout;
};

/**
 * Process payout (approve or reject)
 */
export const processPayout = async (id: string, data: ProcessPayoutRequest, processedBy: string) => {
  const { status, notes, transactionId } = data;

  const payout = await prisma.payout.findUnique({
    where: { id },
  });

  if (!payout) {
    throw new ApiError('Payout not found', 404);
  }

  if (payout.status !== 'pending') {
    throw new ApiError('Payout has already been processed', 400);
  }

  const seller = await prisma.seller.findUnique({
    where: { id: payout.sellerId },
  });

  if (!seller) {
    throw new ApiError('Seller not found', 404);
  }

  const processedPayout = await prisma.$transaction(async (tx) => {
    if (status === 'completed') {
      // Update seller balances
      await tx.seller.update({
        where: { id: payout.sellerId },
        data: {
          pendingBalance: { decrement: payout.amount },
          totalEarnings: { increment: payout.finalAmount },
        },
      });
    } else if (status === 'rejected') {
      // Return amount to available balance
      await tx.seller.update({
        where: { id: payout.sellerId },
        data: {
          availableBalance: { increment: payout.amount },
          pendingBalance: { decrement: payout.amount },
        },
      });
    }

    // Update payout
    const updated = await tx.payout.update({
      where: { id },
      data: {
        status,
        notes,
        transactionId,
        processedAt: new Date(),
        processedBy,
      },
    });

    return updated;
  });

  return processedPayout;
};

/**
 * Get seller payouts
 */
export const getSellerPayouts = async (sellerId: string, params: PayoutQueryParams) => {
  const { page = 1, limit = 10, status } = params;
  const skip = (page - 1) * limit;

  const where: any = { sellerId };

  if (status) {
    where.status = status;
  }

  const total = await prisma.payout.count({ where });

  const payouts = await prisma.payout.findMany({
    where,
    skip,
    take: limit,
    orderBy: { requestedAt: 'desc' },
  });

  return {
    payouts,
    meta: buildPaginationMeta(page, limit, total),
  };
};

/**
 * Get payout statistics
 */
export const getPayoutStats = async () => {
  const totalPayouts = await prisma.payout.count();
  const pendingPayouts = await prisma.payout.count({ where: { status: 'pending' } });
  const completedPayouts = await prisma.payout.count({ where: { status: 'completed' } });
  const rejectedPayouts = await prisma.payout.count({ where: { status: 'rejected' } });

  const totalPaid = await prisma.payout.aggregate({
    where: { status: 'completed' },
    _sum: { finalAmount: true },
  });

  const pendingAmount = await prisma.payout.aggregate({
    where: { status: 'pending' },
    _sum: { finalAmount: true },
  });

  return {
    totalPayouts,
    pendingPayouts,
    completedPayouts,
    rejectedPayouts,
    totalPaid: totalPaid._sum.finalAmount || 0,
    pendingAmount: pendingAmount._sum.finalAmount || 0,
  };
};

/**
 * Request payout from seller earnings
 */
export const requestPayout = async (sellerId: string, amount: number, paymentMethod: string, accountDetails: string) => {
  const seller = await prisma.seller.findUnique({
    where: { id: sellerId },
  });

  if (!seller) {
    throw new ApiError('Seller not found', 404);
  }

  // Check minimum payout
  const settings = await prisma.platformSettings.findFirst();
  const minPayoutAmount = settings?.minPayoutAmount || 1000;

  if (amount < minPayoutAmount) {
    throw new ApiError(`Minimum payout amount is ${minPayoutAmount}`, 400);
  }

  if (seller.availableBalance < amount) {
    throw new ApiError('Insufficient available balance', 400);
  }

  const commissionDeduction = amount * (seller.commissionRate / 100);
  const finalAmount = amount - commissionDeduction;

  const payout = await prisma.$transaction(async (tx) => {
    // Update seller balances
    await tx.seller.update({
      where: { id: sellerId },
      data: {
        availableBalance: { decrement: amount },
        pendingBalance: { increment: amount },
      },
    });

    // Create payout
    const newPayout = await tx.payout.create({
      data: {
        sellerId,
        amount,
        commissionDeduction,
        finalAmount,
        status: 'pending',
        paymentMethod,
        accountDetails,
      },
    });

    return newPayout;
  });

  return payout;
};
