# Divine Marketplace - Full Stack E-Commerce Platform

A complete Multi-Role E-Commerce Marketplace for God Idols and Spiritual Products with Role Hierarchy (Super Admin > Admin > Seller > Consumer).

## Project Structure

```
divine-marketplace/
├── app/                    # React Frontend (Vite + TypeScript)
├── backend/                # Node.js Backend (Express + Prisma)
└── README.md              # This file
```

## Quick Start

### 1. Start the Backend

```bash
cd backend

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# Setup database
npm run db:generate
npm run db:migrate
npm run db:seed

# Start server
npm run dev
```

Backend will run on `http://localhost:5000`

### 2. Start the Frontend

```bash
cd app

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your backend URL

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5173`

### 3. Login with Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | super@divine.com | admin123 |
| Admin | admin@divine.com | admin123 |
| Seller | seller@divine.com | seller123 |

## Features

### Multi-Role System
- **Super Admin**: Full platform control, can create admins
- **Admin**: Manage sellers, products, orders, payouts
- **Seller**: Manage own products, view orders, request payouts
- **Consumer**: Browse and purchase products (future implementation)

### Product Management
- God Idols with specific attributes:
  - Deity (Ganesh, Krishna, Shiva, Durga, etc.)
  - Material (Brass, Marble, Resin, Silver, etc.)
  - Dimensions (Height, Weight)
  - Handcrafted status
  - Occasion & Religion Category
  - Packaging Type
- Product approval workflow
- Inventory tracking with low stock alerts

### Order Management
- Complete order lifecycle
- Status tracking (Pending → Confirmed → Processing → Shipped → Delivered)
- Order timeline with history
- Multi-seller order support

### Payout System
- Automatic commission calculation
- Seller earnings tracking
- Payout request workflow
- Admin approval process

### Support System
- Editable Support Pages (Help Center, Privacy Policy, Terms)
- FAQ Management
- Contact Query handling

### Dashboard & Analytics
- Role-specific dashboards
- Revenue charts
- Order statistics
- Category distribution
- Recent activity widgets

## Tech Stack

### Frontend
- React 19 + TypeScript 5
- Vite 7 (Build tool)
- Tailwind CSS 3 + shadcn/ui
- Zustand (State management)
- React Router v7
- Recharts (Charts)
- TanStack Table (Data tables)

### Backend
- Node.js 18+ + Express 4
- TypeScript 5
- Prisma 5 (ORM)
- PostgreSQL 14+
- JWT Authentication
- bcryptjs (Password hashing)
- express-validator (Validation)

## API Documentation

All API endpoints are prefixed with `/api`:

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `GET /api/auth/profile` - Get profile

### Resources
- `/api/users` - User management
- `/api/sellers` - Seller management
- `/api/products` - Product CRUD
- `/api/orders` - Order management
- `/api/payouts` - Payout requests
- `/api/coupons` - Coupon management
- `/api/dashboard` - Dashboard data
- `/api/support` - Support pages & FAQs

See backend README for complete API documentation.

## Environment Variables

### Backend (.env)
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/divine_marketplace"
PORT=5000
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## Development Commands

### Backend
```bash
npm run dev          # Development server
npm run build        # Build for production
npm run db:migrate   # Run migrations
npm run db:seed      # Seed data
npm run db:studio    # Prisma Studio
```

### Frontend
```bash
npm run dev          # Development server
npm run build        # Build for production
npm run preview      # Preview build
```

## Deployment

### Backend Deployment
1. Set `NODE_ENV=production`
2. Set secure `JWT_SECRET`
3. Configure PostgreSQL database
4. Run migrations: `npm run db:migrate`
5. Build: `npm run build`
6. Start: `npm start`

### Frontend Deployment
1. Set `VITE_API_URL` to production backend
2. Build: `npm run build`
3. Deploy `dist/` folder to static hosting

## Screenshots

### Super Admin Dashboard
- Platform overview with key metrics
- Admin & Seller management
- Full product and order control

### Admin Dashboard
- Operational metrics
- Product approval queue
- Order and payout management

### Seller Dashboard
- Personal sales analytics
- Product management
- Order tracking
- Earnings overview

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License - feel free to use for personal or commercial projects.

## Support

For issues or questions:
- Check the individual README files in `app/` and `backend/`
- Review the API documentation
- Check the database schema in `backend/prisma/schema.prisma`

---

Built with ❤️ for the spiritual community.
