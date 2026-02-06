import { PrismaClient, UserRole, UserStatus, OrderStatus, PaymentStatus, PayoutStatus, QueryStatus, QueryPriority, Deity, Material, ReligionCategory, PackagingType, Occasion, AddressType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  await prisma.$transaction([
    prisma.queryResponse.deleteMany(),
    prisma.contactQuery.deleteMany(),
    prisma.orderTimeline.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),
    prisma.inventoryMovement.deleteMany(),
    prisma.product.deleteMany(),
    prisma.payout.deleteMany(),
    prisma.coupon.deleteMany(),
    prisma.address.deleteMany(),
    prisma.consumer.deleteMany(),
    prisma.seller.deleteMany(),
    prisma.admin.deleteMany(),
    prisma.fAQ.deleteMany(),
    prisma.supportPage.deleteMany(),
    prisma.platformSettings.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  console.log('✅ Cleared existing data');

  // Create Super Admin
  const superAdminPassword = await bcrypt.hash('admin123', 10);
  const superAdmin = await prisma.user.create({
    data: {
      email: 'super@divine.com',
      password: superAdminPassword,
      name: 'Super Admin',
      role: UserRole.super_admin,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=super',
      phone: '+91-9876543210',
      status: UserStatus.active,
    },
  });

  await prisma.admin.create({
    data: {
      userId: superAdmin.id,
      permissions: ['all'],
    },
  });

  console.log('✅ Created Super Admin');

  // Create Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@divine.com',
      password: adminPassword,
      name: 'Platform Admin',
      role: UserRole.admin,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
      phone: '+91-9876543211',
      status: UserStatus.active,
    },
  });

  await prisma.admin.create({
    data: {
      userId: admin.id,
      permissions: ['manage_sellers', 'manage_products', 'manage_orders', 'view_reports'],
      createdBy: superAdmin.id,
    },
  });

  console.log('✅ Created Admin');

  // Create Sellers
  const sellerPassword = await bcrypt.hash('seller123', 10);
  
  const seller1 = await prisma.user.create({
    data: {
      email: 'seller@divine.com',
      password: sellerPassword,
      name: 'Divine Creations',
      role: UserRole.seller,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=seller',
      phone: '+91-9876543212',
      status: UserStatus.active,
    },
  });

  await prisma.seller.create({
    data: {
      userId: seller1.id,
      businessName: 'Divine Creations Pvt Ltd',
      businessAddress: '123 Craft Street, Jaipur, Rajasthan',
      gstNumber: '08ABCDE1234F1Z5',
      commissionRate: 15,
      totalEarnings: 125000,
      availableBalance: 45000,
      pendingBalance: 8000,
      createdByAdminId: admin.id,
    },
  });

  const seller2 = await prisma.user.create({
    data: {
      email: 'seller2@divine.com',
      password: sellerPassword,
      name: 'Sacred Arts',
      role: UserRole.seller,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=seller2',
      phone: '+91-9876543213',
      status: UserStatus.active,
    },
  });

  await prisma.seller.create({
    data: {
      userId: seller2.id,
      businessName: 'Sacred Arts & Crafts',
      businessAddress: '456 Temple Road, Varanasi, UP',
      gstNumber: '09FGHIJ5678K2Z6',
      commissionRate: 12,
      totalEarnings: 85000,
      availableBalance: 28000,
      pendingBalance: 5000,
      createdBySuperId: superAdmin.id,
    },
  });

  const seller3 = await prisma.user.create({
    data: {
      email: 'brass@divine.com',
      password: sellerPassword,
      name: 'Brass Heritage',
      role: UserRole.seller,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=brass',
      phone: '+91-9876543214',
      status: UserStatus.active,
    },
  });

  await prisma.seller.create({
    data: {
      userId: seller3.id,
      businessName: 'Brass Heritage Works',
      businessAddress: '789 Metal Market, Moradabad, UP',
      gstNumber: '09KLMNO9012P3Z7',
      commissionRate: 10,
      totalEarnings: 210000,
      availableBalance: 75000,
      pendingBalance: 12000,
      createdBy: admin.id,
    },
  });

  console.log('✅ Created Sellers');

  // Create Consumers
  const consumerPassword = await bcrypt.hash('password123', 10);
  
  const consumer1 = await prisma.user.create({
    data: {
      email: 'customer1@gmail.com',
      password: consumerPassword,
      name: 'Amit Kumar',
      role: UserRole.consumer,
      phone: '+91-9876543230',
      status: UserStatus.active,
    },
  });

  const consumer1Data = await prisma.consumer.create({
    data: {
      userId: consumer1.id,
    },
  });

  const address1 = await prisma.address.create({
    data: {
      userId: consumer1Data.id,
      type: AddressType.home,
      street: '45 Green Valley, Sector 12',
      city: 'Noida',
      state: 'Uttar Pradesh',
      pincode: '201301',
      country: 'India',
      isDefault: true,
    },
  });

  const consumer2 = await prisma.user.create({
    data: {
      email: 'customer2@gmail.com',
      password: consumerPassword,
      name: 'Sunita Devi',
      role: UserRole.consumer,
      phone: '+91-9876543231',
      status: UserStatus.active,
    },
  });

  const consumer2Data = await prisma.consumer.create({
    data: {
      userId: consumer2.id,
    },
  });

  const address2 = await prisma.address.create({
    data: {
      userId: consumer2Data.id,
      type: AddressType.home,
      street: '78 Lake View Apartments',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560001',
      country: 'India',
      isDefault: true,
    },
  });

  console.log('✅ Created Consumers');

  // Create Products
  const seller1Data = await prisma.seller.findUnique({ where: { userId: seller1.id } });
  const seller2Data = await prisma.seller.findUnique({ where: { userId: seller2.id } });
  const seller3Data = await prisma.seller.findUnique({ where: { userId: seller3.id } });

  const products = await prisma.product.createMany({
    data: [
      {
        name: 'Brass Ganesha Idol - Blessing Pose',
        description: 'Beautiful handcrafted brass Ganesha idol in blessing pose. Perfect for home temple and gifts.',
        deity: Deity.Ganesh,
        material: Material.Brass,
        height: 8,
        weight: 450,
        handcrafted: true,
        occasion: [Occasion.Puja, Occasion.Diwali, Occasion.Housewarming],
        religionCategory: ReligionCategory.Hindu,
        packagingType: PackagingType.Velvet_Box,
        fragile: false,
        price: 2499,
        comparePrice: 2999,
        stockQuantity: 25,
        lowStockThreshold: 5,
        images: ['https://images.unsplash.com/photo-1567593810070-7a3d471af022?w=400'],
        rating: 4.8,
        reviewCount: 124,
        sellerId: seller1Data!.id,
        status: UserStatus.active,
        isFeatured: true,
        tags: ['ganesh', 'brass', 'handcrafted'],
      },
      {
        name: 'Marble Krishna with Flute',
        description: 'Exquisite white marble Krishna idol playing flute. Hand-painted details.',
        deity: Deity.Krishna,
        material: Material.Marble,
        height: 12,
        weight: 1200,
        handcrafted: true,
        occasion: [Occasion.Puja, Occasion.Festival, Occasion.Wedding],
        religionCategory: ReligionCategory.Hindu,
        packagingType: PackagingType.Wooden_Case,
        fragile: true,
        price: 5499,
        comparePrice: 6499,
        stockQuantity: 8,
        lowStockThreshold: 3,
        images: ['https://images.unsplash.com/photo-1606293459339-fed7f6d4c6c0?w=400'],
        rating: 4.9,
        reviewCount: 89,
        sellerId: seller2Data!.id,
        status: UserStatus.active,
        isFeatured: true,
        tags: ['krishna', 'marble', 'flute'],
      },
      {
        name: 'Panchdhatu Shiva Lingam',
        description: 'Sacred Panchdhatu (five metal) Shiva Lingam for daily worship.',
        deity: Deity.Shiva,
        material: Material.Panchdhatu,
        height: 6,
        weight: 800,
        handcrafted: true,
        occasion: [Occasion.Puja, Occasion.Daily_Worship],
        religionCategory: ReligionCategory.Hindu,
        packagingType: PackagingType.Box,
        fragile: false,
        price: 1899,
        stockQuantity: 15,
        lowStockThreshold: 5,
        images: ['https://images.unsplash.com/photo-1615796153287-98eacf0abb13?w=400'],
        rating: 4.7,
        reviewCount: 156,
        sellerId: seller3Data!.id,
        status: UserStatus.active,
        isFeatured: false,
        tags: ['shiva', 'lingam', 'panchdhatu'],
      },
      {
        name: 'Silver Lakshmi-Ganesh Pair',
        description: 'Pure silver Lakshmi and Ganesha idol pair for Diwali puja.',
        deity: Deity.Lakshmi,
        material: Material.Silver,
        height: 4,
        weight: 150,
        handcrafted: true,
        occasion: [Occasion.Diwali, Occasion.Puja, Occasion.Corporate],
        religionCategory: ReligionCategory.Hindu,
        packagingType: PackagingType.Gift_Wrap,
        fragile: true,
        price: 8999,
        stockQuantity: 12,
        lowStockThreshold: 3,
        images: ['https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400'],
        rating: 4.9,
        reviewCount: 67,
        sellerId: seller1Data!.id,
        status: UserStatus.active,
        isFeatured: true,
        tags: ['lakshmi', 'ganesh', 'silver', 'diwali'],
      },
      {
        name: 'Wooden Hanuman Murti',
        description: 'Hand-carved teak wood Hanuman idol in blessing pose.',
        deity: Deity.Hanuman,
        material: Material.Wood,
        height: 10,
        weight: 600,
        handcrafted: true,
        occasion: [Occasion.Puja, Occasion.Tuesday_Special],
        religionCategory: ReligionCategory.Hindu,
        packagingType: PackagingType.Box,
        fragile: false,
        price: 3299,
        stockQuantity: 3,
        lowStockThreshold: 5,
        images: ['https://images.unsplash.com/photo-1604608672516-b0315e6f5b67?w=400'],
        rating: 4.6,
        reviewCount: 45,
        sellerId: seller2Data!.id,
        status: UserStatus.active,
        isFeatured: false,
        tags: ['hanuman', 'wood', 'handcarved'],
      },
    ],
  });

  console.log('✅ Created Products');

  // Create Support Pages
  await prisma.supportPage.createMany({
    data: [
      {
        slug: 'help-center',
        title: 'Help Center',
        content: `# Help Center

Welcome to Divine Marketplace Help Center. We're here to assist you with any questions or concerns.

## Getting Started
- How to create an account
- Browsing products
- Placing an order
- Payment options

## For Sellers
- How to become a seller
- Listing products
- Managing inventory
- Understanding payouts

## Contact Us
If you can't find what you're looking for, please reach out to our support team at support@divinemarketplace.com`,
        updatedBy: superAdmin.id,
      },
      {
        slug: 'faqs',
        title: 'Frequently Asked Questions',
        content: `# Frequently Asked Questions

## General Questions

**Q: What is Divine Marketplace?**
A: Divine Marketplace is India's premier online platform for authentic spiritual products, God idols, and religious artifacts.

**Q: Are the products authentic?**
A: Yes, all products are sourced directly from verified artisans and sellers across India.

## Order & Shipping

**Q: How long does shipping take?**
A: Most orders are delivered within 5-7 business days.`,
        updatedBy: superAdmin.id,
      },
      {
        slug: 'privacy-policy',
        title: 'Privacy Policy',
        content: `# Privacy Policy

Last updated: April 1, 2024

## Introduction
Divine Marketplace respects your privacy and is committed to protecting your personal data.

## Information We Collect
- Personal identification information
- Address information for shipping
- Payment information
- Order history and preferences`,
        updatedBy: superAdmin.id,
      },
      {
        slug: 'terms-conditions',
        title: 'Terms & Conditions',
        content: `# Terms & Conditions

Last updated: April 1, 2024

## 1. Acceptance of Terms
By accessing and using Divine Marketplace, you accept and agree to be bound by these Terms.

## 2. User Accounts
- You must provide accurate information
- You must be 18 years or older`,
        updatedBy: superAdmin.id,
      },
    ],
  });

  console.log('✅ Created Support Pages');

  // Create FAQs
  await prisma.fAQ.createMany({
    data: [
      {
        question: 'How do I track my order?',
        answer: 'You can track your order by logging into your account and visiting the "My Orders" section.',
        category: 'Orders',
        order: 1,
        isActive: true,
      },
      {
        question: 'What payment methods do you accept?',
        answer: 'We accept UPI, Credit/Debit cards, Net Banking, Cash on Delivery (COD), and popular wallets.',
        category: 'Payment',
        order: 2,
        isActive: true,
      },
      {
        question: 'How can I become a seller?',
        answer: 'To become a seller, click on "Sell with Us" and fill out the registration form.',
        category: 'Selling',
        order: 3,
        isActive: true,
      },
    ],
  });

  console.log('✅ Created FAQs');

  // Create Platform Settings
  await prisma.platformSettings.create({
    data: {
      platformName: 'Divine Marketplace',
      platformLogo: '/logo.png',
      supportEmail: 'support@divinemarketplace.com',
      supportPhone: '+91-1800-123-4567',
      defaultCommissionRate: 15,
      minPayoutAmount: 1000,
      currency: 'INR',
      timezone: 'Asia/Kolkata',
    },
  });

  console.log('✅ Created Platform Settings');

  // Create Coupons
  await prisma.coupon.createMany({
    data: [
      {
        code: 'DIWALI500',
        description: 'Diwali Special - Flat ₹500 off on orders above ₹5000',
        discountType: 'fixed',
        discountValue: 500,
        minOrderAmount: 5000,
        maxDiscountAmount: 500,
        usageLimit: 100,
        usageCount: 45,
        startDate: new Date('2024-10-01'),
        endDate: new Date('2024-11-15'),
        applicableTo: 'all',
        isActive: true,
        createdBy: superAdmin.id,
      },
      {
        code: 'BRASS15',
        description: '15% off on all brass items',
        discountType: 'percentage',
        discountValue: 15,
        maxDiscountAmount: 1000,
        usageLimit: 200,
        usageCount: 89,
        startDate: new Date('2024-04-01'),
        endDate: new Date('2024-04-30'),
        applicableTo: 'all',
        isActive: true,
        createdBy: superAdmin.id,
      },
    ],
  });

  console.log('✅ Created Coupons');

  // Create Contact Queries
  await prisma.contactQuery.createMany({
    data: [
      {
        name: 'Vikram Singh',
        email: 'vikram@example.com',
        phone: '+91-9876543240',
        subject: 'Bulk order inquiry',
        message: 'I want to place a bulk order of 50 Ganesha idols for corporate gifting.',
        category: 'Bulk Order',
        status: QueryStatus.open,
        priority: QueryPriority.high,
      },
      {
        name: 'Anita Sharma',
        email: 'anita@example.com',
        subject: 'Product customization',
        message: 'Can I get a custom marble Krishna idol made?',
        category: 'Customization',
        status: QueryStatus.in_progress,
        priority: QueryPriority.medium,
        assignedTo: admin.id,
      },
    ],
  });

  console.log('✅ Created Contact Queries');

  // Create Payouts
  await prisma.payout.createMany({
    data: [
      {
        sellerId: seller1Data!.id,
        amount: 25000,
        commissionDeduction: 3750,
        finalAmount: 21250,
        status: PayoutStatus.completed,
        paymentMethod: 'Bank Transfer',
        accountDetails: '****4521',
        transactionId: 'TXN789456123',
        requestedAt: new Date('2024-03-20'),
        processedAt: new Date('2024-03-21'),
        processedBy: superAdmin.id,
      },
      {
        sellerId: seller2Data!.id,
        amount: 18000,
        commissionDeduction: 2160,
        finalAmount: 15840,
        status: PayoutStatus.completed,
        paymentMethod: 'UPI',
        accountDetails: 'sacred@upi',
        transactionId: 'TXN789456124',
        requestedAt: new Date('2024-03-25'),
        processedAt: new Date('2024-03-26'),
        processedBy: admin.id,
      },
      {
        sellerId: seller3Data!.id,
        amount: 35000,
        commissionDeduction: 3500,
        finalAmount: 31500,
        status: PayoutStatus.pending,
        paymentMethod: 'Bank Transfer',
        accountDetails: '****7894',
        requestedAt: new Date('2024-04-12'),
      },
    ],
  });

  console.log('✅ Created Payouts');

  console.log('\n🎉 Database seed completed successfully!');
  console.log('\nDefault Login Credentials:');
  console.log('  Super Admin: super@divine.com / admin123');
  console.log('  Admin: admin@divine.com / admin123');
  console.log('  Seller: seller@divine.com / seller123');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
