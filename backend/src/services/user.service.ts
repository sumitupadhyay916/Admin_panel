import bcrypt from 'bcryptjs';
import prisma from '@/config/database';
import { ApiError } from '@/middleware/errorHandler';
import type { CreateUserRequest, UpdateUserRequest, UserQueryParams } from '@/types';
import { buildPaginationMeta } from '@/utils/response';

/**
 * Get all users with pagination and filters
 */
export const getUsers = async (params: UserQueryParams) => {
  const { page = 1, limit = 10, search, status, role, sortBy = 'createdAt', sortOrder = 'desc' } = params;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (status) {
    where.status = status;
  }

  if (role) {
    where.role = role;
  }

  // Get total count
  const total = await prisma.user.count({ where });

  // Get users
  const users = await prisma.user.findMany({
    where,
    skip,
    take: limit,
    orderBy: {
      [sortBy]: sortOrder,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      avatar: true,
      phone: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      admin: true,
      seller: true,
    },
  });

  return {
    users,
    meta: buildPaginationMeta(page, limit, total),
  };
};

/**
 * Get user by ID
 */
export const getUserById = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      admin: true,
      seller: true,
      consumer: {
        include: {
          addresses: true,
        },
      },
    },
  });

  if (!user) {
    throw new ApiError('User not found', 404);
  }

  const { password, ...userWithoutPassword } = user;

  return userWithoutPassword;
};

/**
 * Create a new user (admin only)
 */
export const createUser = async (data: CreateUserRequest, createdBy: string) => {
  const { email, password, name, phone, role, status = 'active' } = data;

  // Check if email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new ApiError('Email already registered', 409);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user with transaction to ensure data consistency
  const user = await prisma.$transaction(async (tx) => {
    // Create user
    const newUser = await tx.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        role: role as any,
        status: status as any,
      },
    });

    // Create role-specific record
    if (role === 'admin') {
      await tx.admin.create({
        data: {
          userId: newUser.id,
          permissions: ['manage_sellers', 'manage_products', 'manage_orders'],
          createdBy,
        },
      });
    } else if (role === 'seller') {
      await tx.seller.create({
        data: {
          userId: newUser.id,
          businessName: name,
          businessAddress: '',
          commissionRate: 15,
          createdBy,
        },
      });
    } else if (role === 'consumer') {
      await tx.consumer.create({
        data: {
          userId: newUser.id,
        },
      });
    }

    return newUser;
  });

  const { password: _, ...userWithoutPassword } = user;

  return userWithoutPassword;
};

/**
 * Update user
 */
export const updateUser = async (id: string, data: UpdateUserRequest) => {
  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    throw new ApiError('User not found', 404);
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: {
      name: data.name,
      phone: data.phone,
      status: data.status as any,
      avatar: data.avatar,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      avatar: true,
      phone: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return updatedUser;
};

/**
 * Delete user
 */
export const deleteUser = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    throw new ApiError('User not found', 404);
  }

  // Prevent deleting super admin
  if (user.role === 'super_admin') {
    throw new ApiError('Cannot delete super admin', 403);
  }

  await prisma.user.delete({
    where: { id },
  });

  return { message: 'User deleted successfully' };
};

/**
 * Toggle user status (activate/suspend)
 */
export const toggleUserStatus = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    throw new ApiError('User not found', 404);
  }

  // Prevent suspending super admin
  if (user.role === 'super_admin') {
    throw new ApiError('Cannot change super admin status', 403);
  }

  const newStatus = user.status === 'active' ? 'suspended' : 'active';

  const updatedUser = await prisma.user.update({
    where: { id },
    data: { status: newStatus },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
    },
  });

  return updatedUser;
};
