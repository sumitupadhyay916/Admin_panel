# Implementation Plan: Category-Based Seller Visibility Filtering

## Overview

This implementation plan breaks down the category-based seller filtering feature into discrete, testable steps. The approach focuses on building the authorization layer first, then integrating it into existing endpoints, and finally adding comprehensive tests.

## Tasks

- [x] 1. Create authorization helper module
  - Create `backend/src/utils/sellerAuthorization.js` with three core functions
  - Implement `getAdminCategoryIds(adminId, prisma)` to fetch admin's assigned categories
  - Implement `buildSellerWhereClause(user, prisma)` to generate Prisma where clauses based on role
  - Implement `canAdminAccessSeller(adminId, sellerId, prisma)` to check specific seller access
  - Handle edge cases: admin with no categories, non-admin roles
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 3.2, 3.5_

- [ ]* 1.1 Write property test for authorization helper
  - **Property 1: Admin Seller List Filtering**
  - **Validates: Requirements 1.1, 1.2, 1.3**
  - Set up fast-check library and test data generators
  - Generate random admins with category assignments, sellers with products
  - Verify buildSellerWhereClause returns correct filtering for admins
  - Verify super admins get no filtering
  - Run 100 iterations minimum

- [ ]* 1.2 Write unit tests for authorization helper edge cases
  - Test admin with zero assigned categories returns empty where clause
  - Test seller/consumer roles throw authorization error
  - Test super admin returns unfiltered where clause
  - Test canAdminAccessSeller with various admin-seller combinations
  - _Requirements: 1.4, 3.5_

- [x] 2. Update listSellers controller function
  - Modify `backend/src/controllers/sellersController.js` listSellers function
  - Import and call `buildSellerWhereClause(req.user, prisma)`
  - Merge authorization where clause with existing filters (status, search)
  - Ensure pagination works correctly with filtered results
  - Add error handling for authorization failures
  - _Requirements: 1.1, 1.2, 1.3, 3.1, 3.2, 3.3_

- [ ]* 2.1 Write property test for listSellers filtering
  - **Property 1: Admin Seller List Filtering**
  - **Validates: Requirements 1.1, 1.2, 1.3**
  - Generate random admins and sellers with category relationships
  - Call listSellers API endpoint
  - Verify returned sellers match filtering criteria
  - Verify super admins see all sellers
  - Run 100 iterations minimum

- [ ]* 2.2 Write unit tests for listSellers
  - Test admin with single category sees correct sellers
  - Test admin with multiple categories sees sellers from all categories
  - Test search functionality works with filtering
  - Test pagination works with filtered results
  - Test empty results when admin has no matching sellers
  - _Requirements: 1.1, 1.2, 1.3, 8.1, 8.2_

- [x] 3. Update getSeller controller function
  - Modify `backend/src/controllers/sellersController.js` getSeller function
  - Add authorization check before fetching seller
  - For super_admin: fetch directly without checks
  - For admin: call `canAdminAccessSeller(req.user.id, req.params.id, prisma)`
  - Return 403 error if authorization fails
  - Return 404 if seller doesn't exist
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [ ]* 3.1 Write property test for getSeller authorization
  - **Property 2: Admin Seller Access Authorization**
  - **Validates: Requirements 1.5, 4.1, 4.2**
  - Generate random admin-seller pairs with various category relationships
  - Attempt to fetch seller details
  - Verify access granted when both conditions met
  - Verify 403 error when conditions not met
  - Run 100 iterations minimum

- [ ]* 3.2 Write unit tests for getSeller
  - Test admin can access seller in their category created by them
  - Test admin can access seller in their category created by super admin
  - Test admin cannot access seller in different category
  - Test admin cannot access seller created by another admin
  - Test super admin can access any seller
  - Test 403 error message format
  - _Requirements: 4.1, 4.2, 4.3, 9.1_

- [x] 4. Update updateSeller controller function
  - Modify `backend/src/controllers/sellersController.js` updateSeller function
  - Add authorization check before updating seller
  - For super_admin: update directly without checks
  - For admin: call `canAdminAccessSeller(req.user.id, req.params.id, prisma)`
  - Return 403 error if authorization fails
  - Proceed with update if authorized
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ]* 4.1 Write property test for updateSeller authorization
  - **Property 2: Admin Seller Access Authorization**
  - **Validates: Requirements 5.1, 5.2**
  - Generate random admin-seller pairs
  - Attempt to update seller
  - Verify update succeeds when authorized
  - Verify 403 error when not authorized
  - Run 100 iterations minimum

- [ ]* 4.2 Write unit tests for updateSeller
  - Test admin can update authorized seller
  - Test admin cannot update unauthorized seller
  - Test super admin can update any seller
  - Test 403 error format
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 5. Update deleteSeller controller function
  - Modify `backend/src/controllers/sellersController.js` deleteSeller function
  - Add authorization check before deleting seller
  - For super_admin: delete directly without checks
  - For admin: call `canAdminAccessSeller(req.user.id, req.params.id, prisma)`
  - Return 403 error if authorization fails
  - Proceed with deletion if authorized
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ]* 5.1 Write property test for deleteSeller authorization
  - **Property 2: Admin Seller Access Authorization**
  - **Validates: Requirements 6.1, 6.2**
  - Generate random admin-seller pairs
  - Attempt to delete seller
  - Verify deletion succeeds when authorized
  - Verify 403 error when not authorized
  - Run 100 iterations minimum

- [ ]* 5.2 Write unit tests for deleteSeller
  - Test admin can delete authorized seller
  - Test admin cannot delete unauthorized seller
  - Test super admin can delete any seller
  - Test 403 error format
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 6. Checkpoint - Ensure all tests pass
  - Run all unit tests and property-based tests
  - Verify no regressions in existing functionality
  - Ensure all tests pass, ask the user if questions arise

- [x] 7. Add security logging for authorization failures
  - Create logging utility in `backend/src/utils/logger.js` if not exists
  - Add logging calls in authorization helper when access is denied
  - Log format: timestamp, userId, role, sellerId, operation, reason
  - Ensure logs include sufficient detail for security auditing
  - _Requirements: 9.4_

- [ ]* 7.1 Write unit tests for security logging
  - Test that 403 errors trigger security logs
  - Verify log format includes all required fields
  - Test different failure scenarios (category mismatch, creator mismatch)
  - _Requirements: 9.4_

- [x] 8. Update error response messages
  - Review all 403 error responses for consistency
  - Ensure descriptive messages explain why access was denied
  - Update 401 error messages if needed
  - Verify error response format matches API standards
  - _Requirements: 9.1, 9.2, 9.3_

- [ ]* 8.1 Write unit tests for error responses
  - Test 403 error message format and content
  - Test 401 error message format
  - Test 404 error message format
  - Verify status codes are correct
  - _Requirements: 9.1, 9.2, 9.3_

- [x] 9. Integration testing with real database
  - Set up test database with sample data
  - Create test admins with various category assignments
  - Create test sellers with products in various categories
  - Run end-to-end tests for all seller endpoints
  - Verify filtering works correctly with real data
  - _Requirements: 1.1, 1.2, 1.3, 4.1, 4.2, 5.1, 5.2, 6.1, 6.2_

- [ ]* 9.1 Write integration tests
  - Test complete flow: admin login → list sellers → view seller → update seller
  - Test super admin flow: login → list all sellers → access any seller
  - Test unauthorized access attempts
  - Test with multiple admins and overlapping categories
  - _Requirements: 1.1, 2.1, 4.1, 5.1, 6.1_

- [x] 10. Final checkpoint - Verify all requirements
  - Run complete test suite (unit + property + integration)
  - Manually test with Postman or similar tool
  - Verify super admin behavior unchanged (backward compatibility)
  - Verify admin filtering works as expected
  - Ensure all tests pass, ask the user if questions arise

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties with 100+ iterations
- Unit tests validate specific examples and edge cases
- Integration tests validate end-to-end flows with real database
- Authorization logic is centralized in helper module for reusability
- All seller-related operations (list, get, update, delete) use the same authorization rules
