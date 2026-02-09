# Design Document: Category-Based Seller Visibility Filtering

## Overview

This design implements category-based seller visibility filtering for admins in a marketplace system. The solution addresses a security and data isolation issue where admins currently see all sellers regardless of category assignments.

The implementation adds authorization logic to the seller list and detail APIs, ensuring admins only see sellers that:
1. Belong to one of the admin's assigned categories (via AdminCategory table)
2. Were created by either the admin themselves OR a super admin

Super admins maintain unrestricted access to all sellers. The solution leverages existing database relationships and adds minimal new code while ensuring proper data isolation.

## Architecture

### High-Level Architecture

```
┌─────────────────┐
│   Frontend      │
│  (React/TS)     │
└────────┬────────┘
         │ HTTP Request
         ▼
┌─────────────────┐
│  Auth Middleware│ ◄── Identifies user role & ID
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Authorization   │ ◄── NEW: Category-based filtering
│    Layer        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Sellers        │
│  Controller     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Prisma ORM     │ ◄── Filtered queries
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   PostgreSQL    │
└─────────────────┘
```

### Key Design Decisions

1. **Authorization at Controller Layer**: Filtering logic is implemented in the controller rather than middleware to allow for endpoint-specific logic and better testability.

2. **Database-Level Filtering**: Use Prisma's query builder to filter at the database level rather than fetching all records and filtering in memory. This ensures scalability and performance.

3. **Reusable Authorization Helper**: Create a shared authorization helper function that can be used across multiple seller-related endpoints (list, get, update, delete).

4. **Backward Compatible**: Super admin behavior remains unchanged - they see all sellers without any filtering.

## Components and Interfaces

### 1. Authorization Helper Module

**File**: `backend/src/utils/sellerAuthorization.js`

**Purpose**: Centralized logic for determining seller visibility and access permissions.

**Functions**:

```javascript
/**
 * Build Prisma where clause for seller filtering based on user role
 * @param {Object} user - The authenticated user object
 * @param {string} user.id - User ID
 * @param {string} user.role - User role (super_admin, admin, seller, consumer)
 * @returns {Promise<Object>} Prisma where clause object
 */
async function buildSellerWhereClause(user, prisma)

/**
 * Check if admin can access a specific seller
 * @param {string} adminId - The admin's user ID
 * @param {string} sellerId - The seller's user ID
 * @param {Object} prisma - Prisma client instance
 * @returns {Promise<boolean>} True if admin can access seller
 */
async function canAdminAccessSeller(adminId, sellerId, prisma)

/**
 * Get admin's assigned category IDs
 * @param {string} adminId - The admin's user ID
 * @param {Object} prisma - Prisma client instance
 * @returns {Promise<number[]>} Array of category IDs
 */
async function getAdminCategoryIds(adminId, prisma)
```

**Implementation Details**:

- `buildSellerWhereClause`: Returns different where clauses based on role:
  - Super admin: `{ role: 'seller' }` (no filtering)
  - Admin: Complex where clause with category and creator filtering
  - Other roles: Throw authorization error

- `canAdminAccessSeller`: Used for detail/update/delete operations to verify access to a specific seller

- `getAdminCategoryIds`: Queries AdminCategory table to get all categories assigned to an admin

### 2. Updated Sellers Controller

**File**: `backend/src/controllers/sellersController.js`

**Modified Functions**:

```javascript
async function listSellers(req, res) {
  // 1. Get authenticated user from req.user
  // 2. Call buildSellerWhereClause(req.user, prisma)
  // 3. Merge with existing filters (status, search)
  // 4. Execute Prisma query with combined where clause
  // 5. Return paginated results
}

async function getSeller(req, res) {
  // 1. Get authenticated user from req.user
  // 2. If super_admin: fetch seller directly
  // 3. If admin: call canAdminAccessSeller()
  // 4. If unauthorized: return 403 error
  // 5. Return seller data
}

async function updateSeller(req, res) {
  // 1. Get authenticated user from req.user
  // 2. If super_admin: update directly
  // 3. If admin: call canAdminAccessSeller()
  // 4. If unauthorized: return 403 error
  // 5. Perform update
}

async function deleteSeller(req, res) {
  // 1. Get authenticated user from req.user
  // 2. If super_admin: delete directly
  // 3. If admin: call canAdminAccessSeller()
  // 4. If unauthorized: return 403 error
  // 5. Perform deletion
}
```

### 3. Database Query Structure

**Admin Seller List Query**:

```javascript
const where = {
  role: 'seller',
  AND: [
    {
      // Seller must belong to one of admin's assigned categories
      // This requires joining through Product -> Category -> AdminCategory
      products: {
        some: {
          category: {
            assignedAdmins: {
              some: {
                adminId: user.id
              }
            }
          }
        }
      }
    },
    {
      // Seller must be created by admin or super admin
      OR: [
        { createdById: user.id },
        { createdBy: { role: 'super_admin' } }
      ]
    }
  ]
}
```

**Note**: The above query assumes sellers are linked to categories through their products. However, reviewing the schema, there's no direct `categoryId` on the User/Seller model. We need to determine the category relationship.

**Alternative Approach** (if sellers should have direct category assignment):

Looking at the schema more carefully, sellers are linked to admins via `adminId`, and admins are linked to categories via `AdminCategory`. However, the problem statement mentions "sellers belong to categories."

**Revised Understanding**: 
- Sellers create products
- Products belong to categories
- Admins are assigned to categories
- Therefore: A seller "belongs" to a category if they have products in that category

**Revised Query**:

```javascript
// For admin listing sellers
const adminCategoryIds = await getAdminCategoryIds(user.id, prisma);

const where = {
  role: 'seller',
  AND: [
    {
      // Seller has at least one product in admin's categories
      products: {
        some: {
          categoryId: { in: adminCategoryIds }
        }
      }
    },
    {
      // Seller created by admin or super admin
      OR: [
        { createdById: user.id },
        { createdBy: { role: 'super_admin' } }
      ]
    }
  ]
}
```

### 4. Error Response Structure

**403 Forbidden Response**:
```json
{
  "success": false,
  "message": "You do not have permission to access this seller. Sellers must belong to your assigned categories and be created by you or a super admin.",
  "data": null
}
```

**401 Unauthorized Response**:
```json
{
  "success": false,
  "message": "Authentication required",
  "data": null
}
```

## Data Models

### Existing Models (No Changes Required)

The existing Prisma schema already has all necessary relationships:

1. **User Model**: Contains role, createdById, adminId
2. **AdminCategory Model**: Links admins to categories
3. **Category Model**: Product categories
4. **Product Model**: Links sellers to categories via categoryId

### Database Indexes

Existing indexes that support this feature:
- `User.role` - Already indexed
- `User.createdById` - Already indexed
- `User.adminId` - Already indexed
- `AdminCategory.adminId` - Already indexed
- `AdminCategory.categoryId` - Already indexed
- `Product.sellerId` - Already indexed
- `Product.categoryId` - Already indexed

No new indexes are required. The existing indexes will efficiently support the filtering queries.


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Admin Seller List Filtering

*For any* admin user with assigned categories, when requesting the seller list, all returned sellers must satisfy BOTH conditions:
1. The seller has at least one product in a category assigned to the admin
2. The seller was created by either the admin themselves OR a user with role 'super_admin'

Additionally, if an admin has multiple assigned categories, sellers with products in ANY of those categories should be included (OR logic, not AND).

**Validates: Requirements 1.1, 1.2, 1.3**

### Property 2: Admin Seller Access Authorization

*For any* admin user and any seller, when the admin attempts to access (view details, update, or delete) a specific seller, the operation should succeed if and only if BOTH conditions are met:
1. The seller has at least one product in a category assigned to the admin
2. The seller was created by either the admin themselves OR a user with role 'super_admin'

If either condition is false, the system must return a 403 Forbidden error with a descriptive message.

**Validates: Requirements 1.5, 4.1, 4.2, 5.1, 5.2, 6.1, 6.2**

### Property 3: Super Admin Unrestricted Access

*For any* super admin user and any seller-related operation (list, view details, update, delete), the system should allow the operation without applying any category-based or creator-based filtering. The super admin should see and access all sellers regardless of:
- Which categories the sellers' products belong to
- Who created the sellers
- Any other filtering criteria

**Validates: Requirements 2.1, 2.2, 2.3, 5.4, 6.4, 10.1**

### Property 4: Non-Admin Role Rejection

*For any* user with role 'seller' or 'consumer', when attempting to access any seller-related endpoint (list, view details, update, delete), the system should return a 403 Forbidden error indicating insufficient permissions.

**Validates: Requirements 3.5**

### Property 5: Empty Category Assignment Edge Case

*For any* admin user with zero assigned categories, when requesting the seller list, the system should return an empty array (no sellers), regardless of how many sellers exist in the database or who created them.

**Validates: Requirements 1.4**

## Error Handling

### Authorization Errors

**403 Forbidden**: Returned when:
- An admin attempts to access a seller outside their assigned categories
- An admin attempts to access a seller not created by themselves or a super admin
- A seller or consumer attempts to access seller management endpoints

Error response format:
```json
{
  "success": false,
  "message": "You do not have permission to access this seller. Sellers must belong to your assigned categories and be created by you or a super admin.",
  "data": null
}
```

**401 Unauthorized**: Returned when:
- Request lacks authentication token
- Authentication token is invalid or expired

Error response format:
```json
{
  "success": false,
  "message": "Authentication required",
  "data": null
}
```

### Validation Errors

**400 Bad Request**: Returned when:
- Required fields are missing in create/update requests
- Field values are invalid (e.g., invalid email format)

Error response format:
```json
{
  "success": false,
  "message": "Validation error: [specific validation message]",
  "data": null
}
```

### Not Found Errors

**404 Not Found**: Returned when:
- Requested seller ID does not exist
- Note: If seller exists but admin lacks permission, return 403 instead of 404 to avoid information leakage

Error response format:
```json
{
  "success": false,
  "message": "Seller not found",
  "data": null
}
```

### Security Logging

All authorization failures (403 errors) should be logged with:
- Timestamp
- User ID and role attempting access
- Seller ID being accessed
- Operation attempted (list, view, update, delete)
- Reason for denial (category mismatch, creator mismatch, or both)

Log format:
```
[WARN] Authorization failure: User {userId} (role: {role}) attempted to {operation} seller {sellerId}. Reason: {reason}
```

## Testing Strategy

### Dual Testing Approach

This feature requires both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests**: Focus on specific examples, edge cases, and error conditions
- Test specific admin-seller-category combinations
- Test error response formats and status codes
- Test edge cases like empty category assignments
- Test integration between authorization helper and controller

**Property-Based Tests**: Verify universal properties across all inputs
- Generate random admins with random category assignments
- Generate random sellers with random products in random categories
- Generate random creator relationships
- Verify filtering rules hold for all generated combinations
- Run minimum 100 iterations per property test

### Property-Based Testing Configuration

**Library**: Use `fast-check` for JavaScript/Node.js property-based testing

**Test Configuration**:
- Minimum 100 iterations per property test (to ensure comprehensive randomized coverage)
- Each property test must reference its design document property
- Tag format: `Feature: category-based-seller-filtering, Property {number}: {property_text}`

**Example Property Test Structure**:
```javascript
// Feature: category-based-seller-filtering, Property 1: Admin Seller List Filtering
fc.assert(
  fc.property(
    adminGenerator(),
    sellerArrayGenerator(),
    async (admin, sellers) => {
      // Test implementation
    }
  ),
  { numRuns: 100 }
);
```

### Unit Test Coverage

Unit tests should cover:

1. **Specific Examples**:
   - Admin with single category sees only sellers in that category
   - Admin with multiple categories sees sellers from all assigned categories
   - Super admin sees all sellers
   - Admin sees sellers they created
   - Admin sees sellers created by super admin
   - Admin does not see sellers created by other admins in different categories

2. **Edge Cases**:
   - Admin with no assigned categories gets empty list
   - Seller with no products (edge case for category determination)
   - Admin attempts to access non-existent seller
   - Multiple admins assigned to same category

3. **Error Conditions**:
   - Unauthenticated request returns 401
   - Seller role attempting access returns 403
   - Consumer role attempting access returns 403
   - Admin accessing unauthorized seller returns 403 with correct message

4. **Integration Points**:
   - Authorization helper correctly queries AdminCategory table
   - Controller correctly applies where clause from authorization helper
   - Pagination works correctly with filtered results
   - Search functionality works correctly with filtered results

### Test Data Generators

For property-based tests, create generators for:

1. **Admin Generator**: Creates admin users with random category assignments (0-5 categories)
2. **Seller Generator**: Creates seller users with random products in random categories
3. **Super Admin Generator**: Creates super admin users
4. **Category Generator**: Creates category records
5. **Product Generator**: Creates products linked to sellers and categories

### Testing Workflow

1. **Unit Tests First**: Write and pass unit tests for specific examples and edge cases
2. **Property Tests**: Implement property-based tests for universal correctness
3. **Integration Tests**: Test end-to-end flows with real database
4. **Manual Testing**: Verify frontend correctly displays filtered data

### Performance Testing

While not part of correctness properties, performance should be validated:
- Measure query execution time for admins with 1, 5, 10 categories
- Measure query execution time with 100, 1000, 10000 sellers
- Verify query uses indexes (check EXPLAIN ANALYZE output)
- Ensure no N+1 query problems
