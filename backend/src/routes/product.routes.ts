import { Router } from 'express';
import * as productController from '@/controllers/product.controller';
import * as validation from '@/middleware/validation';
import { authenticate, authorize } from '@/middleware/auth';

const router = Router();

// Public routes (no authentication required)
/**
 * @route   GET /api/products
 * @desc    Get all products
 * @access  Public
 */
router.get('/', validation.paginationValidation, productController.getProducts);

/**
 * @route   GET /api/products/:id
 * @desc    Get product by ID
 * @access  Public
 */
router.get('/:id', validation.uuidParamValidation('id'), productController.getProductById);

// Protected routes (authentication required)
router.use(authenticate);

/**
 * @route   POST /api/products
 * @desc    Create new product
 * @access  Seller
 */
router.post(
  '/',
  authorize('seller'),
  validation.createProductValidation,
  productController.createProduct
);

/**
 * @route   PUT /api/products/:id
 * @desc    Update product
 * @access  Seller (own products), Admin, Super Admin
 */
router.put(
  '/:id',
  authorize('super_admin', 'admin', 'seller'),
  validation.uuidParamValidation('id'),
  validation.updateProductValidation,
  productController.updateProduct
);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete product
 * @access  Seller (own products), Admin, Super Admin
 */
router.delete(
  '/:id',
  authorize('super_admin', 'admin', 'seller'),
  validation.uuidParamValidation('id'),
  productController.deleteProduct
);

/**
 * @route   POST /api/products/:id/approve
 * @desc    Approve product
 * @access  Super Admin, Admin
 */
router.post(
  '/:id/approve',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  productController.approveProduct
);

/**
 * @route   POST /api/products/:id/reject
 * @desc    Reject product
 * @access  Super Admin, Admin
 */
router.post(
  '/:id/reject',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  productController.rejectProduct
);

/**
 * @route   POST /api/products/:id/toggle-featured
 * @desc    Toggle featured status
 * @access  Super Admin, Admin
 */
router.post(
  '/:id/toggle-featured',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  productController.toggleFeatured
);

/**
 * @route   GET /api/products/stats/overview
 * @desc    Get product statistics
 * @access  Super Admin, Admin
 */
router.get('/stats/overview', authorize('super_admin', 'admin'), productController.getProductStats);

/**
 * @route   GET /api/products/stats/low-stock
 * @desc    Get low stock products
 * @access  Super Admin, Admin, Seller
 */
router.get(
  '/stats/low-stock',
  authorize('super_admin', 'admin', 'seller'),
  productController.getLowStockProducts
);

export default router;
