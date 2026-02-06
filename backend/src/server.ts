import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from '@/routes/auth.routes';
import userRoutes from '@/routes/user.routes';
import sellerRoutes from '@/routes/seller.routes';
import productRoutes from '@/routes/product.routes';
import orderRoutes from '@/routes/order.routes';
import payoutRoutes from '@/routes/payout.routes';
import dashboardRoutes from '@/routes/dashboard.routes';
import supportRoutes from '@/routes/support.routes';
import couponRoutes from '@/routes/coupon.routes';

// Import middleware
import { errorHandler } from '@/middleware/errorHandler';
import { notFoundResponse } from '@/utils/response';

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// SECURITY MIDDLEWARE
// ============================================

// Helmet for security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Stricter rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many authentication attempts, please try again later.',
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// ============================================
// REQUEST PARSING MIDDLEWARE
// ============================================

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ============================================
// HEALTH CHECK ENDPOINT
// ============================================

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ============================================
// API ROUTES
// ============================================

const API_PREFIX = '/api';

// Auth routes
app.use(`${API_PREFIX}/auth`, authRoutes);

// User management routes
app.use(`${API_PREFIX}/users`, userRoutes);

// Seller routes
app.use(`${API_PREFIX}/sellers`, sellerRoutes);

// Product routes
app.use(`${API_PREFIX}/products`, productRoutes);

// Order routes
app.use(`${API_PREFIX}/orders`, orderRoutes);

// Payout routes
app.use(`${API_PREFIX}/payouts`, payoutRoutes);

// Dashboard routes
app.use(`${API_PREFIX}/dashboard`, dashboardRoutes);

// Support routes
app.use(`${API_PREFIX}/support`, supportRoutes);

// Coupon routes
app.use(`${API_PREFIX}/coupons`, couponRoutes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req: Request, res: Response) => {
  notFoundResponse(res, `Route ${req.originalUrl} not found`);
});

// Global error handler
app.use(errorHandler);

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║     🙏 Divine Marketplace Backend Server 🙏              ║
║                                                          ║
║     Server running on port ${PORT}                        ║
║     Environment: ${(process.env.NODE_ENV || 'development').padEnd(20)}           ║
║     API URL: http://localhost:${PORT}/api                  ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

export default app;
