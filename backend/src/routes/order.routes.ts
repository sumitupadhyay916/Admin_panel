import { Router } from 'express';
import * as orderController from '@/controllers/order.controller';
import * as validation from '@/middleware/validation';
import { authenticate, authorize } from '@/middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/orders
 * @desc    Get all orders
 * @access  Super Admin, Admin, Seller
 */
router.get(
  '/',
  authorize('super_admin', 'admin', 'seller'),
  validation.paginationValidation,
  orderController.getOrders
);

/**
 * @route   POST /api/orders
 * @desc    Create new order
 * @access  Super Admin, Admin
 */
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validation.createOrderValidation,
  orderController.createOrder
);

/**
 * @route   GET /api/orders/stats
 * @desc    Get order statistics
 * @access  Super Admin, Admin
 */
router.get('/stats', authorize('super_admin', 'admin'), orderController.getOrderStats);

/**
 * @route   GET /api/orders/seller
 * @desc    Get seller orders
 * @access  Seller
 */
router.get('/seller', authorize('seller'), orderController.getSellerOrders);

/**
 * @route   GET /api/orders/:id
 * @desc    Get order by ID
 * @access  Super Admin, Admin, Seller
 */
router.get(
  '/:id',
  authorize('super_admin', 'admin', 'seller'),
  validation.uuidParamValidation('id'),
  orderController.getOrderById
);

/**
 * @route   PUT /api/orders/:id/status
 * @desc    Update order status
 * @access  Super Admin, Admin, Seller
 */
router.put(
  '/:id/status',
  authorize('super_admin', 'admin', 'seller'),
  validation.uuidParamValidation('id'),
  validation.updateOrderStatusValidation,
  orderController.updateOrderStatus
);

export default router;
