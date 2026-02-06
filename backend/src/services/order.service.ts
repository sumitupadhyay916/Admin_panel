import prisma from '@/config/database';
import { ApiError } from '@/middleware/errorHandler';
import type { CreateOrderRequest, UpdateOrderStatusRequest, OrderQueryParams } from '@/types';
import { buildPaginationMeta } from '@/utils/response';

/**
 * Generate unique order number
 */
const generateOrderNumber = async (): Promise<string> => {
  const date = new Date();
  const year = date.getFullYear();
  const count = await prisma.order.count();
  const sequence = (count + 1).toString().padStart(4, '0');
  return `DM-${year}-${sequence}`;
};

/**
 * Get all orders with pagination and filters
 */
export const getOrders = async (params: OrderQueryParams) => {
  const {
    page = 1,
    limit = 10,
    search,
    status,
    paymentStatus,
    sellerId,
    customerId,
    startDate,
    endDate,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = params;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {};

  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: 'insensitive' } },
      { customer: { user: { name: { contains: search, mode: 'insensitive' } } } },
      { customer: { user: { email: { contains: search, mode: 'insensitive' } } } },
    ];
  }

  if (status) {
    where.orderStatus = status;
  }

  if (paymentStatus) {
    where.paymentStatus = paymentStatus;
  }

  if (customerId) {
    where.customerId = customerId;
  }

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) where.createdAt.lte = new Date(endDate);
  }

  // If sellerId is provided, filter orders that contain items from this seller
  if (sellerId) {
    where.items = {
      some: {
        sellerId,
      },
    };
  }

  // Get total count
  const total = await prisma.order.count({ where });

  // Get orders
  const orders = await prisma.order.findMany({
    where,
    skip,
    take: limit,
    orderBy: {
      [sortBy]: sortOrder,
    },
    include: {
      customer: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      },
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              images: true,
            },
          },
        },
      },
      shippingAddress: true,
      billingAddress: true,
      timelines: {
        orderBy: {
          createdAt: 'asc',
        },
      },
    },
  });

  return {
    orders,
    meta: buildPaginationMeta(page, limit, total),
  };
};

/**
 * Get order by ID
 */
export const getOrderById = async (id: string) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      customer: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      },
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              images: true,
            },
          },
        },
      },
      shippingAddress: true,
      billingAddress: true,
      timelines: {
        orderBy: {
          createdAt: 'asc',
        },
      },
    },
  });

  if (!order) {
    throw new ApiError('Order not found', 404);
  }

  return order;
};

/**
 * Create a new order
 */
export const createOrder = async (data: CreateOrderRequest) => {
  const { customerId, shippingAddressId, billingAddressId, items, couponCode, paymentMethod, notes } = data;

  // Validate customer
  const customer = await prisma.consumer.findUnique({
    where: { id: customerId },
  });

  if (!customer) {
    throw new ApiError('Customer not found', 404);
  }

  // Validate addresses
  const shippingAddress = await prisma.address.findUnique({
    where: { id: shippingAddressId },
  });

  if (!shippingAddress) {
    throw new ApiError('Shipping address not found', 404);
  }

  const billingAddress = await prisma.address.findUnique({
    where: { id: billingAddressId },
  });

  if (!billingAddress) {
    throw new ApiError('Billing address not found', 404);
  }

  // Process order items
  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = await prisma.product.findUnique({
      where: { id: item.productId },
      include: {
        seller: true,
      },
    });

    if (!product) {
      throw new ApiError(`Product not found: ${item.productId}`, 404);
    }

    if (product.status !== 'active') {
      throw new ApiError(`Product ${product.name} is not available`, 400);
    }

    if (product.stockQuantity < item.quantity) {
      throw new ApiError(`Insufficient stock for ${product.name}`, 400);
    }

    const totalPrice = product.price * item.quantity;
    subtotal += totalPrice;

    orderItems.push({
      productId: product.id,
      productName: product.name,
      productImage: product.images[0] || '',
      deity: product.deity,
      material: product.material,
      height: product.height,
      weight: product.weight,
      packagingType: product.packagingType,
      fragile: product.fragile,
      quantity: item.quantity,
      unitPrice: product.price,
      totalPrice,
      sellerId: product.sellerId,
      sellerName: product.seller.businessName,
    });
  }

  // Calculate totals
  const taxAmount = subtotal * 0.12; // 12% tax
  const shippingAmount = subtotal > 5000 ? 0 : 150; // Free shipping over 5000
  let discountAmount = 0;

  // Apply coupon if provided
  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: couponCode },
    });

    if (coupon && coupon.isActive && new Date(coupon.endDate) > new Date()) {
      if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
        throw new ApiError('Coupon usage limit exceeded', 400);
      }

      if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
        throw new ApiError(`Minimum order amount for coupon is ${coupon.minOrderAmount}`, 400);
      }

      if (coupon.discountType === 'percentage') {
        discountAmount = subtotal * (coupon.discountValue / 100);
        if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
          discountAmount = coupon.maxDiscountAmount;
        }
      } else {
        discountAmount = coupon.discountValue;
      }

      // Update coupon usage
      await prisma.coupon.update({
        where: { id: coupon.id },
        data: { usageCount: { increment: 1 } },
      });
    }
  }

  const totalAmount = subtotal + taxAmount + shippingAmount - discountAmount;

  // Calculate seller earnings and platform commission
  let sellerEarnings = 0;
  let platformCommission = 0;

  for (const item of orderItems) {
    const product = await prisma.product.findUnique({
      where: { id: item.productId },
      include: { seller: true },
    });

    if (product) {
      const commission = item.totalPrice * (product.seller.commissionRate / 100);
      platformCommission += commission;
      sellerEarnings += item.totalPrice - commission;
    }
  }

  // Generate order number
  const orderNumber = await generateOrderNumber();

  // Create order with transaction
  const order = await prisma.$transaction(async (tx) => {
    // Create order
    const newOrder = await tx.order.create({
      data: {
        orderNumber,
        customerId,
        shippingAddressId,
        billingAddressId,
        subtotal,
        taxAmount,
        shippingAmount,
        discountAmount,
        totalAmount,
        couponCode,
        paymentMethod,
        notes,
        sellerEarnings,
        platformCommission,
        orderStatus: 'pending',
        paymentStatus: paymentMethod === 'COD' ? 'pending' : 'paid',
        fulfillmentStatus: 'unfulfilled',
      },
    });

    // Create order items
    for (const item of orderItems) {
      await tx.orderItem.create({
        data: {
          ...item,
          orderId: newOrder.id,
        },
      });

      // Update product stock
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stockQuantity: { decrement: item.quantity },
        },
      });

      // Create inventory movement
      await tx.inventoryMovement.create({
        data: {
          productId: item.productId,
          type: 'out',
          quantity: item.quantity,
          previousStock: 0, // Will be updated
          newStock: 0, // Will be updated
          reason: `Order #${orderNumber}`,
          createdBy: 'system',
        },
      });
    }

    // Create order timeline
    await tx.orderTimeline.create({
      data: {
        orderId: newOrder.id,
        status: 'pending',
        description: 'Order placed successfully',
        createdBy: 'system',
      },
    });

    return newOrder;
  });

  return getOrderById(order.id);
};

/**
 * Update order status
 */
export const updateOrderStatus = async (id: string, data: UpdateOrderStatusRequest, userId: string) => {
  const { status, description, trackingNumber, carrier } = data;

  const order = await prisma.order.findUnique({
    where: { id },
  });

  if (!order) {
    throw new ApiError('Order not found', 404);
  }

  // Update order
  const updatedOrder = await prisma.$transaction(async (tx) => {
    // Update order status
    const updated = await tx.order.update({
      where: { id },
      data: {
        orderStatus: status as any,
        trackingNumber: trackingNumber || order.trackingNumber,
        carrier: carrier || order.carrier,
        fulfillmentStatus: status === 'shipped' ? 'fulfilled' : order.fulfillmentStatus,
      },
    });

    // Create timeline entry
    await tx.orderTimeline.create({
      data: {
        orderId: id,
        status: status as any,
        description: description || `Order status updated to ${status}`,
        createdBy: userId,
      },
    });

    return updated;
  });

  return getOrderById(updatedOrder.id);
};

/**
 * Get order statistics
 */
export const getOrderStats = async () => {
  const totalOrders = await prisma.order.count();
  const pendingOrders = await prisma.order.count({ where: { orderStatus: 'pending' } });
  const processingOrders = await prisma.order.count({
    where: { orderStatus: { in: ['confirmed', 'processing'] } },
  });
  const shippedOrders = await prisma.order.count({ where: { orderStatus: 'shipped' } });
  const deliveredOrders = await prisma.order.count({ where: { orderStatus: 'delivered' } });
  const cancelledOrders = await prisma.order.count({ where: { orderStatus: 'cancelled' } });

  const revenue = await prisma.order.aggregate({
    where: { orderStatus: { not: 'cancelled' } },
    _sum: { totalAmount: true },
  });

  return {
    totalOrders,
    pendingOrders,
    processingOrders,
    shippedOrders,
    deliveredOrders,
    cancelledOrders,
    totalRevenue: revenue._sum.totalAmount || 0,
  };
};

/**
 * Get seller orders
 */
export const getSellerOrders = async (sellerId: string, params: OrderQueryParams) => {
  const { page = 1, limit = 10, status } = params;
  const skip = (page - 1) * limit;

  const where: any = {
    items: {
      some: {
        sellerId,
      },
    },
  };

  if (status) {
    where.orderStatus = status;
  }

  const total = await prisma.order.count({ where });

  const orders = await prisma.order.findMany({
    where,
    skip,
    take: limit,
    orderBy: { createdAt: 'desc' },
    include: {
      customer: {
        include: {
          user: {
            select: {
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      },
      items: {
        where: {
          sellerId,
        },
      },
    },
  });

  return {
    orders,
    meta: buildPaginationMeta(page, limit, total),
  };
};
