import type { Request, Response, NextFunction } from 'express';
import * as dashboardService from '@/services/dashboard.service';
import { successResponse } from '@/utils/response';
import { ApiError } from '@/middleware/errorHandler';

/**
 * Get super admin dashboard stats
 */
export const getSuperAdminDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await dashboardService.getSuperAdminDashboardStats();
    successResponse(res, 'Dashboard stats retrieved successfully', stats);
  } catch (error) {
    next(error);
  }
};

/**
 * Get admin dashboard stats
 */
export const getAdminDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await dashboardService.getAdminDashboardStats();
    successResponse(res, 'Dashboard stats retrieved successfully', stats);
  } catch (error) {
    next(error);
  }
};

/**
 * Get seller dashboard stats
 */
export const getSellerDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || !req.user.seller) {
      throw new ApiError('Seller authentication required', 403);
    }
    const stats = await dashboardService.getSellerDashboardStats(req.user.seller.id);
    successResponse(res, 'Dashboard stats retrieved successfully', stats);
  } catch (error) {
    next(error);
  }
};

/**
 * Get revenue chart data
 */
export const getRevenueChart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { months } = req.query;
    const data = await dashboardService.getRevenueChartData(months ? parseInt(months as string) : 12);
    successResponse(res, 'Revenue chart data retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};

/**
 * Get orders chart data
 */
export const getOrdersChart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { months } = req.query;
    const data = await dashboardService.getOrdersChartData(months ? parseInt(months as string) : 12);
    successResponse(res, 'Orders chart data retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};

/**
 * Get category distribution data
 */
export const getCategoryChart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await dashboardService.getCategoryChartData();
    successResponse(res, 'Category chart data retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};

/**
 * Get recent orders
 */
export const getRecentOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { limit } = req.query;
    const orders = await dashboardService.getRecentOrders(limit ? parseInt(limit as string) : 5);
    successResponse(res, 'Recent orders retrieved successfully', orders);
  } catch (error) {
    next(error);
  }
};

/**
 * Get pending products
 */
export const getPendingProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { limit } = req.query;
    const products = await dashboardService.getPendingProducts(limit ? parseInt(limit as string) : 5);
    successResponse(res, 'Pending products retrieved successfully', products);
  } catch (error) {
    next(error);
  }
};

/**
 * Get pending payouts
 */
export const getPendingPayouts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { limit } = req.query;
    const payouts = await dashboardService.getPendingPayouts(limit ? parseInt(limit as string) : 5);
    successResponse(res, 'Pending payouts retrieved successfully', payouts);
  } catch (error) {
    next(error);
  }
};

/**
 * Get open queries
 */
export const getOpenQueries = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { limit } = req.query;
    const queries = await dashboardService.getOpenQueries(limit ? parseInt(limit as string) : 5);
    successResponse(res, 'Open queries retrieved successfully', queries);
  } catch (error) {
    next(error);
  }
};
