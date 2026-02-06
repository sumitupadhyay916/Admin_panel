import type { Request, Response, NextFunction } from 'express';
import * as productService from '@/services/product.service';
import { successResponse, createdResponse } from '@/utils/response';
import { ApiError } from '@/middleware/errorHandler';

/**
 * Get all products
 */
export const getProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, search, deity, material, minPrice, maxPrice, status, sellerId, isFeatured, sortBy, sortOrder } = req.query;
    const result = await productService.getProducts({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      search: search as string,
      deity: deity as string,
      material: material as string,
      minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
      status: status as string,
      sellerId: sellerId as string,
      isFeatured: isFeatured === 'true' ? true : isFeatured === 'false' ? false : undefined,
      sortBy: sortBy as string,
      sortOrder: sortOrder as 'asc' | 'desc',
    });
    successResponse(res, 'Products retrieved successfully', result.products, result.meta);
  } catch (error) {
    next(error);
  }
};

/**
 * Get product by ID
 */
export const getProductById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);
    successResponse(res, 'Product retrieved successfully', product);
  } catch (error) {
    next(error);
  }
};

/**
 * Create new product
 */
export const createProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || !req.user.seller) {
      throw new ApiError('Seller authentication required', 403);
    }
    const product = await productService.createProduct(req.body, req.user.seller.id);
    createdResponse(res, 'Product created successfully', product);
  } catch (error) {
    next(error);
  }
};

/**
 * Update product
 */
export const updateProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const sellerId = req.user?.role === 'seller' ? req.user.seller?.id : undefined;
    const product = await productService.updateProduct(id, req.body, sellerId);
    successResponse(res, 'Product updated successfully', product);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete product
 */
export const deleteProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const sellerId = req.user?.role === 'seller' ? req.user.seller?.id : undefined;
    const result = await productService.deleteProduct(id, sellerId);
    successResponse(res, result.message);
  } catch (error) {
    next(error);
  }
};

/**
 * Approve product (admin only)
 */
export const approveProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError('Authentication required', 401);
    }
    const { id } = req.params;
    const product = await productService.updateProductStatus(id, 'active', req.user.userId);
    successResponse(res, 'Product approved successfully', product);
  } catch (error) {
    next(error);
  }
};

/**
 * Reject product (admin only)
 */
export const rejectProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError('Authentication required', 401);
    }
    const { id } = req.params;
    const product = await productService.updateProductStatus(id, 'rejected', req.user.userId);
    successResponse(res, 'Product rejected successfully', product);
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle featured status (admin only)
 */
export const toggleFeatured = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await productService.toggleFeatured(id);
    successResponse(res, `Product ${product.isFeatured ? 'marked as' : 'removed from'} featured`, product);
  } catch (error) {
    next(error);
  }
};

/**
 * Get low stock products
 */
export const getLowStockProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const sellerId = req.user?.role === 'seller' ? req.user.seller?.id : undefined;
    const products = await productService.getLowStockProducts(sellerId);
    successResponse(res, 'Low stock products retrieved successfully', products);
  } catch (error) {
    next(error);
  }
};

/**
 * Get product statistics
 */
export const getProductStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await productService.getProductStats();
    successResponse(res, 'Product statistics retrieved successfully', stats);
  } catch (error) {
    next(error);
  }
};
