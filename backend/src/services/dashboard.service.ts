import prisma from '@/config/database';

/**
 * Get dashboard statistics for super admin
 */
export const getSuperAdminDashboardStats = async () => {
  // Get counts
  const totalUsers = await prisma.user.count();
  const totalSellers = await prisma.user.count({ where: { role: 'seller' } });
  const totalCustomers = await prisma.user.count({ where: { role: 'consumer' } });
  const totalAdmins = await prisma.user.count({ where: { role: { in: ['super_admin', 'admin'] } } });

  const totalProducts = await prisma.product.count();
  const totalOrders = await prisma.order.count();

  // Get revenue stats
  const revenueStats = await prisma.order.aggregate({
    where: { orderStatus: { not: 'cancelled' } },
    _sum: {
      totalAmount: true,
      platformCommission: true,
      sellerEarnings: true,
    },
  });

  // Get pending counts
  const pendingOrders = await prisma.order.count({ where: { orderStatus: 'pending' } });
  const pendingProducts = await prisma.product.count({ where: { status: 'pending' } });
  const pendingPayouts = await prisma.payout.count({ where: { status: 'pending' } });
  const openQueries = await prisma.contactQuery.count({
    where: { status: { in: ['open', 'in_progress'] } },
  });
  const lowStockProducts = await prisma.product.count({
    where: {
      stockQuantity: {
        lte: { lowStockThreshold: true },
      },
    },
  });

  // Calculate changes (mock for now - would compare with previous period in real app)
  const revenueChange = 12.5;
  const ordersChange = 8.3;
  const customersChange = 15.2;

  return {
    totalRevenue: revenueStats._sum.totalAmount || 0,
    totalOrders,
    totalProducts,
    totalCustomers: totalCustomers,
    totalSellers,
    pendingOrders,
    lowStockProducts,
    pendingPayouts,
    openQueries,
    revenueChange,
    ordersChange,
    customersChange,
    totalCommission: revenueStats._sum.platformCommission || 0,
    totalSellerEarnings: revenueStats._sum.sellerEarnings || 0,
  };
};

/**
 * Get dashboard statistics for admin
 */
export const getAdminDashboardStats = async () => {
  const totalSellers = await prisma.user.count({ where: { role: 'seller' } });
  const totalProducts = await prisma.product.count();
  const totalOrders = await prisma.order.count();

  const revenueStats = await prisma.order.aggregate({
    where: { orderStatus: { not: 'cancelled' } },
    _sum: {
      totalAmount: true,
    },
  });

  const pendingOrders = await prisma.order.count({ where: { orderStatus: 'pending' } });
  const pendingProducts = await prisma.product.count({ where: { status: 'pending' } });
  const lowStockProducts = await prisma.product.count({
    where: {
      stockQuantity: {
        lte: { lowStockThreshold: true },
      },
    },
  });

  return {
    totalRevenue: revenueStats._sum.totalAmount || 0,
    totalOrders,
    totalProducts,
    totalSellers,
    pendingOrders,
    pendingProducts,
    lowStockProducts,
  };
};

/**
 * Get dashboard statistics for seller
 */
export const getSellerDashboardStats = async (sellerId: string) => {
  const seller = await prisma.seller.findUnique({
    where: { id: sellerId },
  });

  if (!seller) {
    throw new Error('Seller not found');
  }

  // Get product counts
  const totalProducts = await prisma.product.count({
    where: { sellerId },
  });

  // Get order counts for this seller
  const orderItems = await prisma.orderItem.findMany({
    where: { sellerId },
    include: {
      order: true,
    },
  });

  const totalOrders = new Set(orderItems.map((item) => item.orderId)).size;
  const pendingOrders = new Set(
    orderItems.filter((item) => item.order.orderStatus === 'pending').map((item) => item.orderId)
  ).size;

  // Get low stock products
  const lowStockProducts = await prisma.product.count({
    where: {
      sellerId,
      stockQuantity: {
        lte: { lowStockThreshold: true },
      },
    },
  });

  // Calculate average rating
  const products = await prisma.product.findMany({
    where: { sellerId },
    select: { rating: true },
  });

  const averageRating =
    products.length > 0
      ? products.reduce((sum, p) => sum + p.rating, 0) / products.length
      : 0;

  return {
    totalOrders,
    totalProducts,
    totalRevenue: seller.totalEarnings,
    availableBalance: seller.availableBalance,
    pendingBalance: seller.pendingBalance,
    pendingOrders,
    lowStockProducts,
    averageRating: Math.round(averageRating * 10) / 10,
    commissionRate: seller.commissionRate,
  };
};

/**
 * Get revenue chart data
 */
export const getRevenueChartData = async (months: number = 12) => {
  const data = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = month.toLocaleString('default', { month: 'short' });

    const startOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
    const endOfMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0);

    const stats = await prisma.order.aggregate({
      where: {
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
        orderStatus: { not: 'cancelled' },
      },
      _sum: {
        totalAmount: true,
        platformCommission: true,
      },
    });

    data.push({
      name: monthName,
      revenue: stats._sum.totalAmount || 0,
      commission: stats._sum.platformCommission || 0,
    });
  }

  return data;
};

/**
 * Get orders chart data
 */
export const getOrdersChartData = async (months: number = 12) => {
  const data = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = month.toLocaleString('default', { month: 'short' });

    const startOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
    const endOfMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0);

    const count = await prisma.order.count({
      where: {
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    data.push({
      name: monthName,
      orders: count,
    });
  }

  return data;
};

/**
 * Get category distribution data
 */
export const getCategoryChartData = async () => {
  const products = await prisma.product.groupBy({
    by: ['deity'],
    _count: {
      id: true,
    },
  });

  return products.map((p) => ({
    name: p.deity,
    value: p._count.id,
  }));
};

/**
 * Get recent orders
 */
export const getRecentOrders = async (limit: number = 5) => {
  return prisma.order.findMany({
    take: limit,
    orderBy: { createdAt: 'desc' },
    include: {
      customer: {
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },
      items: {
        take: 1,
      },
    },
  });
};

/**
 * Get pending products
 */
export const getPendingProducts = async (limit: number = 5) => {
  return prisma.product.findMany({
    where: { status: 'pending' },
    take: limit,
    include: {
      seller: {
        select: {
          businessName: true,
        },
      },
    },
  });
};

/**
 * Get pending payouts
 */
export const getPendingPayouts = async (limit: number = 5) => {
  return prisma.payout.findMany({
    where: { status: 'pending' },
    take: limit,
    include: {
      seller: {
        select: {
          businessName: true,
        },
      },
    },
  });
};

/**
 * Get open queries
 */
export const getOpenQueries = async (limit: number = 5) => {
  return prisma.contactQuery.findMany({
    where: {
      status: { in: ['open', 'in_progress'] },
    },
    take: limit,
    orderBy: { createdAt: 'desc' },
  });
};
