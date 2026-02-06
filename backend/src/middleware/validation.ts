import type { Request, Response, NextFunction } from 'express';
import { validationResult, body, param, query } from 'express-validator';
import { badRequestResponse } from '@/utils/response';

/**
 * Validate request using express-validator results
 */
export const validate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((error) => ({
      field: error.type === 'field' ? error.path : undefined,
      message: error.msg,
    }));

    badRequestResponse(res, 'Validation failed', formattedErrors);
    return;
  }

  next();
};

// ============================================
// AUTH VALIDATIONS
// ============================================

export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

export const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('phone').optional().trim(),
  body('role')
    .optional()
    .isIn(['admin', 'seller', 'consumer'])
    .withMessage('Invalid role'),
  validate,
];

// ============================================
// USER VALIDATIONS
// ============================================

export const createUserValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('phone').optional().trim(),
  body('role').notEmpty().isIn(['admin', 'seller', 'consumer']).withMessage('Valid role is required'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Invalid status'),
  validate,
];

export const updateUserValidation = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('phone').optional().trim(),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Invalid status'),
  body('avatar').optional().trim().isURL().withMessage('Avatar must be a valid URL'),
  validate,
];

// ============================================
// SELLER VALIDATIONS
// ============================================

export const createSellerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('businessName').trim().notEmpty().withMessage('Business name is required'),
  body('businessAddress').trim().notEmpty().withMessage('Business address is required'),
  body('gstNumber').optional().trim(),
  body('commissionRate')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Commission rate must be between 0 and 100'),
  validate,
];

export const updateSellerValidation = [
  body('businessName').optional().trim().notEmpty().withMessage('Business name cannot be empty'),
  body('businessAddress')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Business address cannot be empty'),
  body('gstNumber').optional().trim(),
  body('commissionRate')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Commission rate must be between 0 and 100'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Invalid status'),
  validate,
];

// ============================================
// PRODUCT VALIDATIONS
// ============================================

export const createProductValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('deity')
    .notEmpty()
    .isIn([
      'Ganesh',
      'Krishna',
      'Shiva',
      'Durga',
      'Lakshmi',
      'Saraswati',
      'Hanuman',
      'Ram',
      'Vishnu',
      'Kali',
      'Other',
    ])
    .withMessage('Valid deity is required'),
  body('material')
    .notEmpty()
    .isIn(['Brass', 'Marble', 'Resin', 'Clay', 'Silver', 'Wood', 'Gold', 'Panchdhatu', 'Copper'])
    .withMessage('Valid material is required'),
  body('height').isFloat({ min: 0 }).withMessage('Height must be a positive number'),
  body('weight').isFloat({ min: 0 }).withMessage('Weight must be a positive number'),
  body('handcrafted').optional().isBoolean(),
  body('occasion').optional().isArray(),
  body('religionCategory')
    .notEmpty()
    .isIn(['Hindu', 'Buddhist', 'Jain', 'Sikh', 'Universal'])
    .withMessage('Valid religion category is required'),
  body('packagingType')
    .notEmpty()
    .isIn(['Box', 'Velvet_Box', 'Wooden_Case', 'Gift_Wrap', 'Standard'])
    .withMessage('Valid packaging type is required'),
  body('fragile').optional().isBoolean(),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('comparePrice').optional().isFloat({ min: 0 }),
  body('stockQuantity').isInt({ min: 0 }).withMessage('Stock quantity must be a non-negative integer'),
  body('lowStockThreshold').optional().isInt({ min: 0 }),
  body('images').isArray({ min: 1 }).withMessage('At least one image is required'),
  body('tags').optional().isArray(),
  validate,
];

export const updateProductValidation = [
  body('name').optional().trim().notEmpty(),
  body('price').optional().isFloat({ min: 0 }),
  body('stockQuantity').optional().isInt({ min: 0 }),
  body('status').optional().isIn(['active', 'inactive', 'pending', 'rejected']),
  body('isFeatured').optional().isBoolean(),
  validate,
];

// ============================================
// ORDER VALIDATIONS
// ============================================

export const createOrderValidation = [
  body('customerId').trim().notEmpty().withMessage('Customer ID is required'),
  body('shippingAddressId').trim().notEmpty().withMessage('Shipping address ID is required'),
  body('billingAddressId').trim().notEmpty().withMessage('Billing address ID is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.productId').trim().notEmpty().withMessage('Product ID is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('paymentMethod').trim().notEmpty().withMessage('Payment method is required'),
  body('couponCode').optional().trim(),
  body('notes').optional().trim(),
  validate,
];

export const updateOrderStatusValidation = [
  body('status')
    .notEmpty()
    .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'])
    .withMessage('Valid status is required'),
  body('description').optional().trim(),
  body('trackingNumber').optional().trim(),
  body('carrier').optional().trim(),
  validate,
];

// ============================================
// PAYOUT VALIDATIONS
// ============================================

export const createPayoutValidation = [
  body('sellerId').trim().notEmpty().withMessage('Seller ID is required'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('paymentMethod').trim().notEmpty().withMessage('Payment method is required'),
  body('accountDetails').trim().notEmpty().withMessage('Account details are required'),
  validate,
];

export const processPayoutValidation = [
  body('status').notEmpty().isIn(['completed', 'rejected']).withMessage('Valid status is required'),
  body('notes').optional().trim(),
  body('transactionId').optional().trim(),
  validate,
];

// ============================================
// COUPON VALIDATIONS
// ============================================

export const createCouponValidation = [
  body('code').trim().notEmpty().withMessage('Coupon code is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('discountType').notEmpty().isIn(['percentage', 'fixed']).withMessage('Valid discount type is required'),
  body('discountValue').isFloat({ min: 0 }).withMessage('Discount value must be positive'),
  body('minOrderAmount').optional().isFloat({ min: 0 }),
  body('maxDiscountAmount').optional().isFloat({ min: 0 }),
  body('usageLimit').optional().isInt({ min: 1 }),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('applicableTo').optional().isIn(['all', 'specific_sellers', 'specific_products']),
  body('sellerIds').optional().isArray(),
  body('productIds').optional().isArray(),
  validate,
];

// ============================================
// SUPPORT PAGE VALIDATIONS
// ============================================

export const updateSupportPageValidation = [
  body('title').optional().trim().notEmpty(),
  body('content').trim().notEmpty().withMessage('Content is required'),
  validate,
];

export const createFAQValidation = [
  body('question').trim().notEmpty().withMessage('Question is required'),
  body('answer').trim().notEmpty().withMessage('Answer is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('order').optional().isInt({ min: 0 }),
  validate,
];

// ============================================
// QUERY VALIDATIONS
// ============================================

export const createQueryValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').optional().trim(),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('message').trim().notEmpty().withMessage('Message is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  validate,
];

export const createQueryResponseValidation = [
  body('message').trim().notEmpty().withMessage('Response message is required'),
  validate,
];

export const updateQueryValidation = [
  body('status').optional().isIn(['open', 'in_progress', 'resolved', 'closed']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('assignedTo').optional().trim(),
  validate,
];

// ============================================
// PARAMS VALIDATIONS
// ============================================

export const uuidParamValidation = (paramName: string) => [
  param(paramName).isUUID().withMessage(`Invalid ${paramName}`),
  validate,
];

export const paginationValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('sortBy').optional().trim(),
  query('sortOrder').optional().isIn(['asc', 'desc']),
  validate,
];
