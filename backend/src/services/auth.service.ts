import bcrypt from 'bcryptjs';
import prisma from '@/config/database';
import { generateToken } from '@/utils/jwt';
import { ApiError } from '@/middleware/errorHandler';
import type { LoginRequest, RegisterRequest } from '@/types';

/**
 * Login user with email and password
 */
export const login = async (data: LoginRequest) => {
  const { email, password } = data;

  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      admin: true,
      seller: true,
      consumer: true,
    },
  });

  if (!user) {
    throw new ApiError('Invalid email or password', 401);
  }

  // Check if user is suspended
  if (user.status === 'suspended') {
    throw new ApiError('Your account has been suspended. Please contact support.', 403);
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError('Invalid email or password', 401);
  }

  // Generate JWT token
  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  // Return user data (excluding password) and token
  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    token,
  };
};

/**
 * Register a new user
 */
export const register = async (data: RegisterRequest) => {
  const { email, password, name, phone, role = 'consumer' } = data;

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new ApiError('Email already registered', 409);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
      phone,
      role: role as any,
      status: 'active',
    },
  });

  // Create role-specific record
  if (role === 'consumer') {
    await prisma.consumer.create({
      data: {
        userId: user.id,
      },
    });
  }

  // Generate JWT token
  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    token,
  };
};

/**
 * Get current user profile
 */
export const getProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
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
 * Change user password
 */
export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new ApiError('User not found', 404);
  }

  // Verify current password
  const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

  if (!isPasswordValid) {
    throw new ApiError('Current password is incorrect', 400);
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update password
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  return { message: 'Password changed successfully' };
};
