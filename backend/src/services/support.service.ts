import prisma from '@/config/database';
import { ApiError } from '@/middleware/errorHandler';
import type { UpdateSupportPageRequest, CreateFAQRequest, PaginationParams } from '@/types';
import { buildPaginationMeta } from '@/utils/response';

/**
 * Get all support pages
 */
export const getSupportPages = async () => {
  return prisma.supportPage.findMany({
    include: {
      updater: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      title: 'asc',
    },
  });
};

/**
 * Get support page by slug
 */
export const getSupportPageBySlug = async (slug: string) => {
  const page = await prisma.supportPage.findUnique({
    where: { slug },
    include: {
      updater: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  if (!page) {
    throw new ApiError('Support page not found', 404);
  }

  return page;
};

/**
 * Update support page
 */
export const updateSupportPage = async (slug: string, data: UpdateSupportPageRequest, updatedBy: string) => {
  const page = await prisma.supportPage.findUnique({
    where: { slug },
  });

  if (!page) {
    throw new ApiError('Support page not found', 404);
  }

  const updatedPage = await prisma.supportPage.update({
    where: { slug },
    data: {
      title: data.title,
      content: data.content,
      updatedBy,
    },
    include: {
      updater: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  return updatedPage;
};

/**
 * Get all FAQs
 */
export const getFAQs = async (params: PaginationParams & { category?: string }) => {
  const { page = 1, limit = 50, category } = params;
  const skip = (page - 1) * limit;

  const where: any = { isActive: true };

  if (category) {
    where.category = category;
  }

  const total = await prisma.fAQ.count({ where });

  const faqs = await prisma.fAQ.findMany({
    where,
    skip,
    take: limit,
    orderBy: [
      { category: 'asc' },
      { order: 'asc' },
    ],
  });

  return {
    faqs,
    meta: buildPaginationMeta(page, limit, total),
  };
};

/**
 * Get FAQ by ID
 */
export const getFAQById = async (id: string) => {
  const faq = await prisma.fAQ.findUnique({
    where: { id },
  });

  if (!faq) {
    throw new ApiError('FAQ not found', 404);
  }

  return faq;
};

/**
 * Create FAQ
 */
export const createFAQ = async (data: CreateFAQRequest) => {
  // Get max order for the category
  const maxOrder = await prisma.fAQ.aggregate({
    where: { category: data.category },
    _max: { order: true },
  });

  const order = data.order ?? (maxOrder._max.order || 0) + 1;

  const faq = await prisma.fAQ.create({
    data: {
      question: data.question,
      answer: data.answer,
      category: data.category,
      order,
      isActive: true,
    },
  });

  return faq;
};

/**
 * Update FAQ
 */
export const updateFAQ = async (id: string, data: Partial<CreateFAQRequest>) => {
  const faq = await prisma.fAQ.findUnique({
    where: { id },
  });

  if (!faq) {
    throw new ApiError('FAQ not found', 404);
  }

  const updatedFAQ = await prisma.fAQ.update({
    where: { id },
    data: {
      question: data.question,
      answer: data.answer,
      category: data.category,
      order: data.order,
      isActive: data.isActive,
    },
  });

  return updatedFAQ;
};

/**
 * Delete FAQ
 */
export const deleteFAQ = async (id: string) => {
  const faq = await prisma.fAQ.findUnique({
    where: { id },
  });

  if (!faq) {
    throw new ApiError('FAQ not found', 404);
  }

  await prisma.fAQ.delete({
    where: { id },
  });

  return { message: 'FAQ deleted successfully' };
};

/**
 * Get platform settings
 */
export const getPlatformSettings = async () => {
  const settings = await prisma.platformSettings.findFirst();

  if (!settings) {
    // Create default settings
    return prisma.platformSettings.create({
      data: {
        platformName: 'Divine Marketplace',
        supportEmail: 'support@divinemarketplace.com',
        supportPhone: '+91-1800-123-4567',
        defaultCommissionRate: 15,
        minPayoutAmount: 1000,
        currency: 'INR',
        timezone: 'Asia/Kolkata',
      },
    });
  }

  return settings;
};

/**
 * Update platform settings
 */
export const updatePlatformSettings = async (data: Partial<{
  platformName: string;
  platformLogo: string;
  supportEmail: string;
  supportPhone: string;
  defaultCommissionRate: number;
  minPayoutAmount: number;
  currency: string;
  timezone: string;
}>) => {
  const settings = await prisma.platformSettings.findFirst();

  if (!settings) {
    throw new ApiError('Platform settings not found', 404);
  }

  const updatedSettings = await prisma.platformSettings.update({
    where: { id: settings.id },
    data,
  });

  return updatedSettings;
};
