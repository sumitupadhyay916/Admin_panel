import { Router } from 'express';
import * as payoutController from '@/controllers/payout.controller';
import * as validation from '@/middleware/validation';
import { authenticate, authorize } from '@/middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/payouts
 * @desc    Get all payouts
 * @access  Super Admin, Admin, Seller
 */
router.get(
  '/',
  authorize('super_admin', 'admin', 'seller'),
  validation.paginationValidation,
  payoutController.getPayouts
);

/**
 * @route   GET /api/payouts/stats
 * @desc    Get payout statistics
 * @access  Super Admin, Admin
 */
router.get('/stats', authorize('super_admin', 'admin'), payoutController.getPayoutStats);

/**
 * @route   GET /api/payouts/seller
 * @desc    Get seller payouts
 * @access  Seller
 */
router.get('/seller', authorize('seller'), payoutController.getSellerPayouts);

/**
 * @route   POST /api/payouts/request
 * @desc    Request payout (for sellers)
 * @access  Seller
 */
router.post(
  '/request',
  authorize('seller'),
  validation.createPayoutValidation,
  payoutController.requestPayout
);

/**
 * @route   GET /api/payouts/:id
 * @desc    Get payout by ID
 * @access  Super Admin, Admin, Seller
 */
router.get(
  '/:id',
  authorize('super_admin', 'admin', 'seller'),
  validation.uuidParamValidation('id'),
  payoutController.getPayoutById
);

/**
 * @route   POST /api/payouts
 * @desc    Create new payout (admin only)
 * @access  Super Admin, Admin
 */
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validation.createPayoutValidation,
  payoutController.createPayout
);

/**
 * @route   POST /api/payouts/:id/process
 * @desc    Process payout (approve/reject)
 * @access  Super Admin, Admin
 */
router.post(
  '/:id/process',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  validation.processPayoutValidation,
  payoutController.processPayout
);

export default router;
