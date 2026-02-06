import bcrypt from 'bcryptjs';
import prisma from '@/config/database';
import { ApiError } from '@/middleware/errorHandler';
import type { CreateSellerRequest, UpdateSellerRequest, PaginationParams } from '@/types';
import { buildPaginationMeta } from '@/utils/response';

/**
 * Get all sellers with pagination and filters
 */
export const getSellers = async (params: PaginationParams & { search?: string; status?: string }) => {
  const { page = 1, limit = 10, search, status, sortBy = 'createdAt', sortOrder = 'desc' } = params;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {};

  if (search) {
    where.OR = [
      { businessName: { contains: search, mode: 'insensitive' } },
      { user: { name: { contains: search, mode: 'insensitive' } } },
      { user: { email: { contains: search, mode: 'insensitive' } } },
    ];
  }

  if (status) {
    where.user = { ...where.user, status };
  }

  // Get total count
  const total = await prisma.seller.count({ where });

  // Get sellers
  const sellers = await prisma.seller.findMany({
    where,
    skip,
    take: limit,
    orderBy: {
      [sortBy]: sortOrder,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          phone: true,
          status: true,
          createdAt: true,
        },
      },
      _count: {
        select: {
          products: true,
        },
      },
    },
  });

  return {
    sellers,
    meta: buildPaginationMeta(page, limit, total),
  };
};

/**
 * Get seller by ID
 */
export const getSellerById = async (id: string) => {
  const seller = await prisma.seller.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          phone: true,
          status: true,
          createdAt: true,
        },
      },
      products: {
        select: {
          id: true,
          name: true,
          status: true,
          stockQuantity: true,
        },
      },
    },
  });

  if (!seller) {
    throw new ApiError('Seller not found', 404);
  }

  return seller;
};

/**
 * Get seller by user ID
 */
export const getSellerByUserId = async (userId: string) => {
  const seller = await prisma.seller.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          phone: true,
          status: true,
          createdAt: true,
        },
      },
    },
  });

  if (!seller) {
    throw new ApiError('Seller not found', 404);
  }

  return seller;
};

/**
 * Create a new seller
 */
export const createSeller = async (data: CreateSellerRequest, createdBy: string) => {
  const {
    email,
    password,
    name,
    phone,
    businessName,
    businessAddress,
    gstNumber,
    commissionRate = 15,
  } = data;

  // Check if email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new ApiError('Email already registered', 409);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create seller with transaction
  const result = await prisma.$transaction(async (tx) => {
    // Create user
    const user = await tx.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        role: 'seller',
        status: 'active',
      },
    });

    // Create seller record
    const seller = await tx.seller.create({
      data: {
        userId: user.id,
        businessName,
        businessAddress,
        gstNumber,
        commissionRate,
        createdBy,
      },
    });

    return { user, seller };
  });

  return {
    id: result.seller.id,
    userId: result.user.id,
    email: result.user.email,
    name: result.user.name,
    avatar: result.user.avatar,
    phone: result.user.phone,
    status: result.user.status,
    businessName: result.seller.businessName,
    businessAddress: result.seller.businessAddress,
    gstNumber: result.seller.gstNumber,
    commissionRate: result.seller.commissionRate,
    totalEarnings: result.seller.totalEarnings,
    availableBalance: result.seller.availableBalance,
    pendingBalance: result.seller.pendingBalance,
    createdAt: result.user.createdAt,
  };
};

/**
 * Update seller
 */
export const updateSeller = async (id: string, data: UpdateSellerRequest) => {
  const seller = await prisma.seller.findUnique({
    where: { id },
  });

  if (!seller) {
    throw new ApiError('Seller not found', 404);
  }

  // Update seller data
  const updatedSeller = await prisma.seller.update({
    where: { id },
    data: {
      businessName: data.businessName,
      businessAddress: data.businessAddress,
      gstNumber: data.gstNumber,
      commissionRate: data.commissionRate,
    },
  });

  // Update user status if provided
  if (data.status) {
    await prisma.user.update({
      where: { id: seller.userId },
      data: { status: data.status as any },
    });
  }

  return updatedSeller;
};

/**
 * Delete seller
 */
export const deleteSeller = async (id: string) => {
  const seller = await prisma.seller.findUnique({
    where: { id },
  });

  if (!seller) {
    throw new ApiError('Seller not found', 404);
  }

  // Delete user (cascade will delete seller record)
  await prisma.user.delete({
    where: { id: seller.userId },
  });

  return { message: 'Seller deleted successfully' };
};

/**
 * Get seller statistics
 */
export const getSellerStats = async (sellerId: string) => {
  const seller = await prisma.seller.findUnique({
    where: { id: sellerId },
    include: {
      _count: {
        select: {
          products: true,
        },
      },
    },
  });

  if (!seller) {
    throw new ApiError('Seller not found', 404);
  }

  // Get order count for this seller
  const orderCount = await prisma.orderItem.count({
    where: { sellerId },
  });

  return {
    totalProducts: seller._count.products,
    totalOrders: orderCount,
    totalEarnings: seller.totalEarnings,
    availableBalance: seller.availableBalance,
    pendingBalance: seller.pendingBalance,
    commissionRate: seller.commissionRate,
  };
};
