import { Router } from 'express';
import * as supportController from '@/controllers/support.controller';
import * as validation from '@/middleware/validation';
import { authenticate, authorize } from '@/middleware/auth';

const router = Router();

// ============================================
// SUPPORT PAGES - PUBLIC
// ============================================

/**
 * @route   GET /api/support/pages
 * @desc    Get all support pages
 * @access  Public
 */
router.get('/pages', supportController.getSupportPages);

/**
 * @route   GET /api/support/pages/:slug
 * @desc    Get support page by slug
 * @access  Public
 */
router.get('/pages/:slug', supportController.getSupportPageBySlug);

// ============================================
// SUPPORT PAGES - PROTECTED
// ============================================

/**
 * @route   PUT /api/support/pages/:slug
 * @desc    Update support page
 * @access  Super Admin, Admin
 */
router.put(
  '/pages/:slug',
  authenticate,
  authorize('super_admin', 'admin'),
  validation.updateSupportPageValidation,
  supportController.updateSupportPage
);

// ============================================
// FAQs - PUBLIC
// ============================================

/**
 * @route   GET /api/support/faqs
 * @desc    Get all FAQs
 * @access  Public
 */
router.get('/faqs', supportController.getFAQs);

/**
 * @route   GET /api/support/faqs/:id
 * @desc    Get FAQ by ID
 * @access  Public
 */
router.get('/faqs/:id', validation.uuidParamValidation('id'), supportController.getFAQById);

// ============================================
// FAQs - PROTECTED
// ============================================

/**
 * @route   POST /api/support/faqs
 * @desc    Create FAQ
 * @access  Super Admin, Admin
 */
router.post(
  '/faqs',
  authenticate,
  authorize('super_admin', 'admin'),
  validation.createFAQValidation,
  supportController.createFAQ
);

/**
 * @route   PUT /api/support/faqs/:id
 * @desc    Update FAQ
 * @access  Super Admin, Admin
 */
router.put(
  '/faqs/:id',
  authenticate,
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  validation.createFAQValidation,
  supportController.updateFAQ
);

/**
 * @route   DELETE /api/support/faqs/:id
 * @desc    Delete FAQ
 * @access  Super Admin, Admin
 */
router.delete(
  '/faqs/:id',
  authenticate,
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  supportController.deleteFAQ
);

// ============================================
// PLATFORM SETTINGS
// ============================================

/**
 * @route   GET /api/support/settings
 * @desc    Get platform settings
 * @access  Public
 */
router.get('/settings', supportController.getPlatformSettings);

/**
 * @route   PUT /api/support/settings
 * @desc    Update platform settings
 * @access  Super Admin
 */
router.put(
  '/settings',
  authenticate,
  authorize('super_admin'),
  supportController.updatePlatformSettings
);

export default router;
