// ============================================
// AUTH TYPES
// ============================================

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role?: string;
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  errors?: ApiError[];
}

export interface ApiError {
  field?: string;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// ============================================
// QUERY PARAMS TYPES
// ============================================

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ProductQueryParams extends PaginationParams {
  search?: string;
  deity?: string;
  material?: string;
  minPrice?: number;
  maxPrice?: number;
  status?: string;
  sellerId?: string;
  isFeatured?: boolean;
}

export interface OrderQueryParams extends PaginationParams {
  search?: string;
  status?: string;
  paymentStatus?: string;
  sellerId?: string;
  customerId?: string;
  startDate?: string;
  endDate?: string;
}

export interface UserQueryParams extends PaginationParams {
  search?: string;
  status?: string;
  role?: string;
}

export interface PayoutQueryParams extends PaginationParams {
  status?: string;
  sellerId?: string;
}

// ============================================
// DASHBOARD TYPES
// ============================================

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  totalSellers: number;
  pendingOrders: number;
  lowStockProducts: number;
  pendingPayouts: number;
  openQueries: number;
  revenueChange: number;
  ordersChange: number;
  customersChange: number;
}

export interface ChartData {
  name: string;
  value: number;
  [key: string]: string | number | undefined;
}

export interface SalesReport {
  period: string;
  totalOrders: number;
  totalRevenue: number;
  totalCommission: number;
  totalSellerEarnings: number;
  averageOrderValue: number;
}

// ============================================
// ORDER TYPES
// ============================================

export interface CreateOrderRequest {
  customerId: string;
  shippingAddressId: string;
  billingAddressId: string;
  items: OrderItemRequest[];
  couponCode?: string;
  paymentMethod: string;
  notes?: string;
}

export interface OrderItemRequest {
  productId: string;
  quantity: number;
}

export interface UpdateOrderStatusRequest {
  status: string;
  description?: string;
  trackingNumber?: string;
  carrier?: string;
}

// ============================================
// PRODUCT TYPES
// ============================================

export interface CreateProductRequest {
  name: string;
  description: string;
  deity: string;
  material: string;
  height: number;
  weight: number;
  handcrafted?: boolean;
  occasion?: string[];
  religionCategory: string;
  packagingType: string;
  fragile?: boolean;
  price: number;
  comparePrice?: number;
  stockQuantity: number;
  lowStockThreshold?: number;
  images: string[];
  tags?: string[];
}

export interface UpdateProductRequest extends Partial<CreateProductRequest> {
  status?: string;
  isFeatured?: boolean;
}

// ============================================
// USER TYPES
// ============================================

export interface CreateUserRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role: string;
  status?: string;
}

export interface UpdateUserRequest {
  name?: string;
  phone?: string;
  status?: string;
  avatar?: string;
}

export interface CreateSellerRequest extends CreateUserRequest {
  businessName: string;
  businessAddress: string;
  gstNumber?: string;
  commissionRate?: number;
}

export interface UpdateSellerRequest {
  businessName?: string;
  businessAddress?: string;
  gstNumber?: string;
  commissionRate?: number;
  status?: string;
}

// ============================================
// PAYOUT TYPES
// ============================================

export interface CreatePayoutRequest {
  sellerId: string;
  amount: number;
  paymentMethod: string;
  accountDetails: string;
}

export interface ProcessPayoutRequest {
  status: 'completed' | 'rejected';
  notes?: string;
  transactionId?: string;
}

// ============================================
// COUPON TYPES
// ============================================

export interface CreateCouponRequest {
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  startDate: string;
  endDate: string;
  applicableTo?: string;
  sellerIds?: string[];
  productIds?: string[];
}

// ============================================
// SUPPORT PAGE TYPES
// ============================================

export interface UpdateSupportPageRequest {
  title?: string;
  content: string;
}

export interface CreateFAQRequest {
  question: string;
  answer: string;
  category: string;
  order?: number;
}

// ============================================
// QUERY TYPES
// ============================================

export interface CreateQueryResponseRequest {
  message: string;
}

export interface UpdateQueryRequest {
  status?: string;
  priority?: string;
  assignedTo?: string;
}
