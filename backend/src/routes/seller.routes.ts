import { Router } from 'express';
import * as sellerController from '@/controllers/seller.controller';
import * as validation from '@/middleware/validation';
import { authenticate, authorize } from '@/middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/sellers
 * @desc    Get all sellers
 * @access  Super Admin, Admin
 */
router.get(
  '/',
  authorize('super_admin', 'admin'),
  validation.paginationValidation,
  sellerController.getSellers
);

/**
 * @route   GET /api/sellers/me
 * @desc    Get current seller profile
 * @access  Seller
 */
router.get('/me', authorize('seller'), sellerController.getMySellerProfile);

/**
 * @route   POST /api/sellers
 * @desc    Create new seller
 * @access  Super Admin, Admin
 */
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validation.createSellerValidation,
  sellerController.createSeller
);

/**
 * @route   GET /api/sellers/:id
 * @desc    Get seller by ID
 * @access  Super Admin, Admin
 */
router.get(
  '/:id',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  sellerController.getSellerById
);

/**
 * @route   PUT /api/sellers/:id
 * @desc    Update seller
 * @access  Super Admin, Admin
 */
router.put(
  '/:id',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  validation.updateSellerValidation,
  sellerController.updateSeller
);

/**
 * @route   DELETE /api/sellers/:id
 * @desc    Delete seller
 * @access  Super Admin, Admin
 */
router.delete(
  '/:id',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  sellerController.deleteSeller
);

/**
 * @route   GET /api/sellers/:id/stats
 * @desc    Get seller statistics
 * @access  Super Admin, Admin
 */
router.get(
  '/:id/stats',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  sellerController.getSellerStats
);

export default router;
