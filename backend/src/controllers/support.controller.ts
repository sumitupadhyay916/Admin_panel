import type { Request, Response, NextFunction } from 'express';
import * as supportService from '@/services/support.service';
import { successResponse, createdResponse } from '@/utils/response';
import { ApiError } from '@/middleware/errorHandler';

// ============================================
// SUPPORT PAGES
// ============================================

/**
 * Get all support pages
 */
export const getSupportPages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const pages = await supportService.getSupportPages();
    successResponse(res, 'Support pages retrieved successfully', pages);
  } catch (error) {
    next(error);
  }
};

/**
 * Get support page by slug
 */
export const getSupportPageBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { slug } = req.params;
    const page = await supportService.getSupportPageBySlug(slug);
    successResponse(res, 'Support page retrieved successfully', page);
  } catch (error) {
    next(error);
  }
};

/**
 * Update support page
 */
export const updateSupportPage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError('Authentication required', 401);
    }
    const { slug } = req.params;
    const page = await supportService.updateSupportPage(slug, req.body, req.user.userId);
    successResponse(res, 'Support page updated successfully', page);
  } catch (error) {
    next(error);
  }
};

// ============================================
// FAQs
// ============================================

/**
 * Get all FAQs
 */
export const getFAQs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, category } = req.query;
    const result = await supportService.getFAQs({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      category: category as string,
    });
    successResponse(res, 'FAQs retrieved successfully', result.faqs, result.meta);
  } catch (error) {
    next(error);
  }
};

/**
 * Get FAQ by ID
 */
export const getFAQById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const faq = await supportService.getFAQById(id);
    successResponse(res, 'FAQ retrieved successfully', faq);
  } catch (error) {
    next(error);
  }
};

/**
 * Create FAQ
 */
export const createFAQ = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const faq = await supportService.createFAQ(req.body);
    createdResponse(res, 'FAQ created successfully', faq);
  } catch (error) {
    next(error);
  }
};

/**
 * Update FAQ
 */
export const updateFAQ = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const faq = await supportService.updateFAQ(id, req.body);
    successResponse(res, 'FAQ updated successfully', faq);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete FAQ
 */
export const deleteFAQ = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await supportService.deleteFAQ(id);
    successResponse(res, result.message);
  } catch (error) {
    next(error);
  }
};

// ============================================
// PLATFORM SETTINGS
// ============================================

/**
 * Get platform settings
 */
export const getPlatformSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const settings = await supportService.getPlatformSettings();
    successResponse(res, 'Platform settings retrieved successfully', settings);
  } catch (error) {
    next(error);
  }
};

/**
 * Update platform settings
 */
export const updatePlatformSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const settings = await supportService.updatePlatformSettings(req.body);
    successResponse(res, 'Platform settings updated successfully', settings);
  } catch (error) {
    next(error);
  }
};
