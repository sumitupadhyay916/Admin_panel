import prisma from '@/config/database';
import { ApiError } from '@/middleware/errorHandler';
import type { CreateProductRequest, UpdateProductRequest, ProductQueryParams } from '@/types';
import { buildPaginationMeta } from '@/utils/response';

/**
 * Get all products with pagination and filters
 */
export const getProducts = async (params: ProductQueryParams) => {
  const {
    page = 1,
    limit = 10,
    search,
    deity,
    material,
    minPrice,
    maxPrice,
    status,
    sellerId,
    isFeatured,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = params;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { tags: { has: search } },
    ];
  }

  if (deity) {
    where.deity = deity;
  }

  if (material) {
    where.material = material;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }

  if (status) {
    where.status = status;
  }

  if (sellerId) {
    where.sellerId = sellerId;
  }

  if (isFeatured !== undefined) {
    where.isFeatured = isFeatured;
  }

  // Get total count
  const total = await prisma.product.count({ where });

  // Get products
  const products = await prisma.product.findMany({
    where,
    skip,
    take: limit,
    orderBy: {
      [sortBy]: sortOrder,
    },
    include: {
      seller: {
        select: {
          id: true,
          businessName: true,
          user: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  return {
    products,
    meta: buildPaginationMeta(page, limit, total),
  };
};

/**
 * Get product by ID
 */
export const getProductById = async (id: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      seller: {
        select: {
          id: true,
          businessName: true,
          user: {
            select: {
              name: true,
              avatar: true,
            },
          },
        },
      },
      inventory: {
        orderBy: {
          createdAt: 'desc',
        },
        take: 10,
      },
    },
  });

  if (!product) {
    throw new ApiError('Product not found', 404);
  }

  return product;
};

/**
 * Create a new product
 */
export const createProduct = async (data: CreateProductRequest, sellerId: string) => {
  const product = await prisma.product.create({
    data: {
      name: data.name,
      description: data.description,
      deity: data.deity as any,
      material: data.material as any,
      height: data.height,
      weight: data.weight,
      handcrafted: data.handcrafted ?? true,
      occasion: data.occasion as any[],
      religionCategory: data.religionCategory as any,
      packagingType: data.packagingType as any,
      fragile: data.fragile ?? false,
      price: data.price,
      comparePrice: data.comparePrice,
      stockQuantity: data.stockQuantity,
      lowStockThreshold: data.lowStockThreshold ?? 5,
      images: data.images,
      tags: data.tags ?? [],
      sellerId,
      status: 'pending', // Products start as pending for approval
    },
  });

  // Create initial inventory movement
  await prisma.inventoryMovement.create({
    data: {
      productId: product.id,
      type: 'in',
      quantity: data.stockQuantity,
      previousStock: 0,
      newStock: data.stockQuantity,
      reason: 'Initial stock',
      createdBy: sellerId,
    },
  });

  return product;
};

/**
 * Update product
 */
export const updateProduct = async (id: string, data: UpdateProductRequest, sellerId?: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    throw new ApiError('Product not found', 404);
  }

  // Check if user is the seller or admin
  if (sellerId && product.sellerId !== sellerId) {
    throw new ApiError('You can only update your own products', 403);
  }

  // Handle stock quantity change
  let stockChange = 0;
  if (data.stockQuantity !== undefined && data.stockQuantity !== product.stockQuantity) {
    stockChange = data.stockQuantity - product.stockQuantity;
  }

  // Update product
  const updatedProduct = await prisma.product.update({
    where: { id },
    data: {
      name: data.name,
      description: data.description,
      deity: data.deity as any,
      material: data.material as any,
      height: data.height,
      weight: data.weight,
      handcrafted: data.handcrafted,
      occasion: data.occasion as any[],
      religionCategory: data.religionCategory as any,
      packagingType: data.packagingType as any,
      fragile: data.fragile,
      price: data.price,
      comparePrice: data.comparePrice,
      stockQuantity: data.stockQuantity,
      lowStockThreshold: data.lowStockThreshold,
      images: data.images,
      tags: data.tags,
      status: data.status as any,
      isFeatured: data.isFeatured,
    },
  });

  // Create inventory movement if stock changed
  if (stockChange !== 0) {
    await prisma.inventoryMovement.create({
      data: {
        productId: id,
        type: stockChange > 0 ? 'in' : 'out',
        quantity: Math.abs(stockChange),
        previousStock: product.stockQuantity,
        newStock: data.stockQuantity!,
        reason: 'Stock adjustment',
        createdBy: sellerId || 'system',
      },
    });
  }

  return updatedProduct;
};

/**
 * Delete product
 */
export const deleteProduct = async (id: string, sellerId?: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    throw new ApiError('Product not found', 404);
  }

  // Check if user is the seller or admin
  if (sellerId && product.sellerId !== sellerId) {
    throw new ApiError('You can only delete your own products', 403);
  }

  await prisma.product.delete({
    where: { id },
  });

  return { message: 'Product deleted successfully' };
};

/**
 * Approve or reject product (admin only)
 */
export const updateProductStatus = async (id: string, status: 'active' | 'rejected', adminId: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    throw new ApiError('Product not found', 404);
  }

  const updatedProduct = await prisma.product.update({
    where: { id },
    data: { status },
  });

  return updatedProduct;
};

/**
 * Toggle featured status (admin only)
 */
export const toggleFeatured = async (id: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    throw new ApiError('Product not found', 404);
  }

  const updatedProduct = await prisma.product.update({
    where: { id },
    data: { isFeatured: !product.isFeatured },
  });

  return updatedProduct;
};

/**
 * Get low stock products
 */
export const getLowStockProducts = async (sellerId?: string) => {
  const where: any = {
    stockQuantity: {
      lte: { lowStockThreshold: true },
    },
  };

  if (sellerId) {
    where.sellerId = sellerId;
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      seller: {
        select: {
          businessName: true,
        },
      },
    },
    orderBy: {
      stockQuantity: 'asc',
    },
  });

  return products;
};

/**
 * Get product statistics
 */
export const getProductStats = async () => {
  const totalProducts = await prisma.product.count();
  const activeProducts = await prisma.product.count({ where: { status: 'active' } });
  const pendingProducts = await prisma.product.count({ where: { status: 'pending' } });
  const featuredProducts = await prisma.product.count({ where: { isFeatured: true } });
  const lowStockProducts = await prisma.product.count({
    where: {
      stockQuantity: {
        lte: { lowStockThreshold: true },
      },
    },
  });

  return {
    totalProducts,
    activeProducts,
    pendingProducts,
    featuredProducts,
    lowStockProducts,
  };
};
