import { Router } from 'express';
import * as dashboardController from '@/controllers/dashboard.controller';
import { authenticate, authorize } from '@/middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// ============================================
// SUPER ADMIN DASHBOARD
// ============================================

/**
 * @route   GET /api/dashboard/super-admin
 * @desc    Get super admin dashboard stats
 * @access  Super Admin
 */
router.get('/super-admin', authorize('super_admin'), dashboardController.getSuperAdminDashboard);

// ============================================
// ADMIN DASHBOARD
// ============================================

/**
 * @route   GET /api/dashboard/admin
 * @desc    Get admin dashboard stats
 * @access  Super Admin, Admin
 */
router.get('/admin', authorize('super_admin', 'admin'), dashboardController.getAdminDashboard);

// ============================================
// SELLER DASHBOARD
// ============================================

/**
 * @route   GET /api/dashboard/seller
 * @desc    Get seller dashboard stats
 * @access  Seller
 */
router.get('/seller', authorize('seller'), dashboardController.getSellerDashboard);

// ============================================
// CHART DATA
// ============================================

/**
 * @route   GET /api/dashboard/charts/revenue
 * @desc    Get revenue chart data
 * @access  Super Admin, Admin, Seller
 */
router.get(
  '/charts/revenue',
  authorize('super_admin', 'admin', 'seller'),
  dashboardController.getRevenueChart
);

/**
 * @route   GET /api/dashboard/charts/orders
 * @desc    Get orders chart data
 * @access  Super Admin, Admin, Seller
 */
router.get(
  '/charts/orders',
  authorize('super_admin', 'admin', 'seller'),
  dashboardController.getOrdersChart
);

/**
 * @route   GET /api/dashboard/charts/categories
 * @desc    Get category distribution data
 * @access  Super Admin, Admin
 */
router.get(
  '/charts/categories',
  authorize('super_admin', 'admin'),
  dashboardController.getCategoryChart
);

// ============================================
// WIDGET DATA
// ============================================

/**
 * @route   GET /api/dashboard/widgets/recent-orders
 * @desc    Get recent orders
 * @access  Super Admin, Admin
 */
router.get(
  '/widgets/recent-orders',
  authorize('super_admin', 'admin'),
  dashboardController.getRecentOrders
);

/**
 * @route   GET /api/dashboard/widgets/pending-products
 * @desc    Get pending products
 * @access  Super Admin, Admin
 */
router.get(
  '/widgets/pending-products',
  authorize('super_admin', 'admin'),
  dashboardController.getPendingProducts
);

/**
 * @route   GET /api/dashboard/widgets/pending-payouts
 * @desc    Get pending payouts
 * @access  Super Admin, Admin
 */
router.get(
  '/widgets/pending-payouts',
  authorize('super_admin', 'admin'),
  dashboardController.getPendingPayouts
);

/**
 * @route   GET /api/dashboard/widgets/open-queries
 * @desc    Get open queries
 * @access  Super Admin, Admin
 */
router.get(
  '/widgets/open-queries',
  authorize('super_admin', 'admin'),
  dashboardController.getOpenQueries
);

export default router;
