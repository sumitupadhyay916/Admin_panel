import type { Request, Response, NextFunction } from 'express';
import * as orderService from '@/services/order.service';
import { successResponse, createdResponse } from '@/utils/response';
import { ApiError } from '@/middleware/errorHandler';

/**
 * Get all orders
 */
export const getOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, search, status, paymentStatus, customerId, startDate, endDate, sortBy, sortOrder } = req.query;
    
    // If seller, only get their orders
    const sellerId = req.user?.role === 'seller' ? req.user.seller?.id : undefined;
    
    const result = await orderService.getOrders({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      search: search as string,
      status: status as string,
      paymentStatus: paymentStatus as string,
      sellerId,
      customerId: customerId as string,
      startDate: startDate as string,
      endDate: endDate as string,
      sortBy: sortBy as string,
      sortOrder: sortOrder as 'asc' | 'desc',
    });
    successResponse(res, 'Orders retrieved successfully', result.orders, result.meta);
  } catch (error) {
    next(error);
  }
};

/**
 * Get order by ID
 */
export const getOrderById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const order = await orderService.getOrderById(id);
    successResponse(res, 'Order retrieved successfully', order);
  } catch (error) {
    next(error);
  }
};

/**
 * Create new order
 */
export const createOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const order = await orderService.createOrder(req.body);
    createdResponse(res, 'Order created successfully', order);
  } catch (error) {
    next(error);
  }
};

/**
 * Update order status
 */
export const updateOrderStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError('Authentication required', 401);
    }
    const { id } = req.params;
    const order = await orderService.updateOrderStatus(id, req.body, req.user.userId);
    successResponse(res, 'Order status updated successfully', order);
  } catch (error) {
    next(error);
  }
};

/**
 * Get order statistics
 */
export const getOrderStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await orderService.getOrderStats();
    successResponse(res, 'Order statistics retrieved successfully', stats);
  } catch (error) {
    next(error);
  }
};

/**
 * Get seller orders
 */
export const getSellerOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || !req.user.seller) {
      throw new ApiError('Seller authentication required', 403);
    }
    const { page, limit, status } = req.query;
    const result = await orderService.getSellerOrders(req.user.seller.id, {
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      status: status as string,
    });
    successResponse(res, 'Seller orders retrieved successfully', result.orders, result.meta);
  } catch (error) {
    next(error);
  }
};
