# Divine Marketplace Backend

A complete Node.js + Express + TypeScript + Prisma backend for the Multi-Role E-Commerce Marketplace for God Idols and Spiritual Products.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control (RBAC)
- **Multi-Role System**: Super Admin > Admin > Seller > Consumer hierarchy
- **Product Management**: Full CRUD with approval workflow for God Idols
- **Order Management**: Complete order lifecycle with inventory tracking
- **Payout System**: Seller earnings and payout request management
- **Support System**: Editable support pages, FAQs, and contact queries
- **Dashboard**: Role-specific analytics and statistics
- **Coupon Management**: Discount codes with flexible rules

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.x
- **Language**: TypeScript 5.x
- **ORM**: Prisma 5.x
- **Database**: PostgreSQL 14+
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: express-validator
- **Security**: Helmet, CORS, express-rate-limit

## Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Seed data
├── src/
│   ├── config/
│   │   └── database.ts  # Prisma client setup
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Auth, validation, error handling
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic
│   ├── types/           # TypeScript types
│   └── utils/           # JWT, response helpers
├── server.ts            # Entry point
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18 or higher
- PostgreSQL 14 or higher
- npm or yarn

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Set up the database**:
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Run migrations
   npm run db:migrate
   
   # Seed the database with default users
   npm run db:seed
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:5000`

### Default Login Credentials

After seeding, you can log in with these accounts:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | super@divine.com | admin123 |
| Admin | admin@divine.com | admin123 |
| Seller | seller@divine.com | seller123 |
| Seller 2 | seller2@divine.com | seller123 |

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/register` - Register new user
- `GET /api/auth/profile` - Get current user profile
- `POST /api/auth/change-password` - Change password

### Users (Super Admin, Admin)
- `GET /api/users` - List all users
- `POST /api/users` - Create new user
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `POST /api/users/:id/toggle-status` - Toggle user status

### Sellers
- `GET /api/sellers` - List all sellers
- `POST /api/sellers` - Create new seller (Admin only)
- `GET /api/sellers/:id` - Get seller details
- `PUT /api/sellers/:id` - Update seller
- `DELETE /api/sellers/:id` - Delete seller
- `GET /api/sellers/:id/products` - Get seller products
- `GET /api/sellers/:id/orders` - Get seller orders
- `GET /api/sellers/:id/stats` - Get seller statistics

### Products
- `GET /api/products` - List all products
- `POST /api/products` - Create new product (Seller)
- `GET /api/products/:id` - Get product details
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `POST /api/products/:id/approve` - Approve product (Admin)
- `POST /api/products/:id/reject` - Reject product (Admin)
- `POST /api/products/:id/stock` - Update stock
- `GET /api/products/low-stock` - Get low stock products
- `GET /api/products/pending` - Get pending products

### Orders
- `GET /api/orders` - List all orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get order details
- `PATCH /api/orders/:id/status` - Update order status
- `POST /api/orders/:id/cancel` - Cancel order
- `GET /api/orders/:id/timeline` - Get order timeline

### Payouts
- `GET /api/payouts` - List all payouts
- `POST /api/payouts` - Create payout request (Seller)
- `POST /api/payouts/:id/process` - Process payout (Admin)
- `GET /api/payouts/pending` - Get pending payouts

### Coupons
- `GET /api/coupons` - List all coupons
- `POST /api/coupons` - Create new coupon
- `PUT /api/coupons/:id` - Update coupon
- `DELETE /api/coupons/:id` - Delete coupon
- `POST /api/coupons/:id/toggle` - Toggle coupon status
- `POST /api/coupons/validate` - Validate coupon

### Dashboard
- `GET /api/dashboard/super-admin` - Super Admin dashboard
- `GET /api/dashboard/admin` - Admin dashboard
- `GET /api/dashboard/seller` - Seller dashboard
- `GET /api/dashboard/charts/revenue` - Revenue chart data
- `GET /api/dashboard/charts/orders` - Orders chart data
- `GET /api/dashboard/charts/categories` - Category distribution

### Support
- `GET /api/support/pages` - Get support pages
- `GET /api/support/pages/:slug` - Get page by slug
- `PUT /api/support/pages/:slug` - Update support page
- `GET /api/support/faqs` - Get all FAQs
- `POST /api/support/faqs` - Create FAQ
- `PUT /api/support/faqs/:id` - Update FAQ
- `DELETE /api/support/faqs/:id` - Delete FAQ
- `GET /api/support/settings` - Get platform settings
- `PUT /api/support/settings` - Update platform settings

## Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm start            # Start production server
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run database migrations
npm run db:push      # Push schema changes (development)
npm run db:seed      # Seed database with default data
npm run db:studio    # Open Prisma Studio
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript type checking
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment mode | development |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:5173 |
| `JWT_SECRET` | Secret key for JWT | Required |
| `JWT_EXPIRES_IN` | JWT expiration time | 7d |

## Database Schema

The database includes the following main entities:

- **Users**: Base user model with roles
- **Admins**: Admin-specific data and permissions
- **Sellers**: Seller business details and earnings
- **Consumers**: Customer data
- **Products**: God idols with attributes (deity, material, dimensions)
- **Orders**: Order management with items and timeline
- **Payouts**: Seller payout requests and processing
- **Coupons**: Discount codes
- **Support Pages**: Editable content pages
- **FAQs**: Frequently asked questions
- **Contact Queries**: Customer support tickets

## Security Features

- JWT authentication with secure token handling
- Role-based access control (RBAC)
- Password hashing with bcryptjs
- Request validation with express-validator
- Rate limiting on auth endpoints
- Helmet for security headers
- CORS configuration
- SQL injection protection via Prisma

## License

MIT
