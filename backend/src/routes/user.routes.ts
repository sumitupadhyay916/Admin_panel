import { Router } from 'express';
import * as userController from '@/controllers/user.controller';
import * as validation from '@/middleware/validation';
import { authenticate, authorize, requirePermission } from '@/middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/users
 * @desc    Get all users
 * @access  Super Admin, Admin
 */
router.get(
  '/',
  authorize('super_admin', 'admin'),
  validation.paginationValidation,
  userController.getUsers
);

/**
 * @route   POST /api/users
 * @desc    Create new user
 * @access  Super Admin, Admin
 */
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validation.createUserValidation,
  userController.createUser
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Super Admin, Admin
 */
router.get(
  '/:id',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  userController.getUserById
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user
 * @access  Super Admin, Admin
 */
router.put(
  '/:id',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  validation.updateUserValidation,
  userController.updateUser
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Super Admin
 */
router.delete(
  '/:id',
  authorize('super_admin'),
  validation.uuidParamValidation('id'),
  userController.deleteUser
);

/**
 * @route   POST /api/users/:id/toggle-status
 * @desc    Toggle user status (activate/suspend)
 * @access  Super Admin, Admin
 */
router.post(
  '/:id/toggle-status',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  userController.toggleUserStatus
);

export default router;
