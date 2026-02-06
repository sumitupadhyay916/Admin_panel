import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from '@/utils/jwt';
import { unauthorizedResponse, forbiddenResponse } from '@/utils/response';
import prisma from '@/config/database';
import type { JwtPayload } from '@/types';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload & {
        admin?: { permissions: string[] } | null;
        seller?: { id: string; commissionRate: number } | null;
      };
    }
  }
}

/**
 * Authenticate JWT token middleware
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      unauthorizedResponse(res, 'Access token is required');
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    // Fetch user from database to ensure they still exist and are active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        admin: true,
        seller: true,
      },
    });

    if (!user) {
      unauthorizedResponse(res, 'User not found');
      return;
    }

    if (user.status === 'suspended') {
      forbiddenResponse(res, 'Your account has been suspended');
      return;
    }

    // Attach user to request
    req.user = {
      ...decoded,
      admin: user.admin,
      seller: user.seller,
    };

    next();
  } catch (error) {
    if (error instanceof Error && error.name === 'TokenExpiredError') {
      unauthorizedResponse(res, 'Token has expired');
      return;
    }
    unauthorizedResponse(res, 'Invalid token');
  }
};

/**
 * Authorize specific roles middleware
 */
export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      unauthorizedResponse(res, 'Authentication required');
      return;
    }

    if (!roles.includes(req.user.role)) {
      forbiddenResponse(res, 'You do not have permission to access this resource');
      return;
    }

    next();
  };
};

/**
 * Check if user has specific permission (for admins)
 */
export const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      unauthorizedResponse(res, 'Authentication required');
      return;
    }

    // Super admin has all permissions
    if (req.user.role === 'super_admin') {
      next();
      return;
    }

    // Check admin permissions
    if (req.user.role === 'admin') {
      const permissions = req.user.admin?.permissions || [];
      if (permissions.includes('all') || permissions.includes(permission)) {
        next();
        return;
      }
    }

    forbiddenResponse(res, 'You do not have permission to perform this action');
  };
};

/**
 * Optional authentication - doesn't fail if no token
 */
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next();
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        admin: true,
        seller: true,
      },
    });

    if (user && user.status === 'active') {
      req.user = {
        ...decoded,
        admin: user.admin,
        seller: user.seller,
      };
    }

    next();
  } catch {
    // Continue without user
    next();
  }
};
