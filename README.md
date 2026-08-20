# OrderLy - Restaurant Ordering System

A modern restaurant ordering platform supporting both **dine-in** and **delivery** orders.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: BetterAuth
- **Validation**: Zod
- **Forms**: React Hook Form
- **UI**: ShadCN + Tailwind CSS v4

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or pnpm

### Setup

1. Clone and install dependencies
```bash
git clone <repo-url>
cd order_ly
npm install
```

2. Copy `.env.example` to `.env` and fill in your values
```bash
cp .env.example .env
```

3. Set up the database
```bash
npx prisma migrate dev --name init
npx prisma db seed
```

4. Start the development server
```bash
npm run dev
```

## Project Structure

```
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages
│   ├── (customer)/        # Customer-facing pages
│   ├── (kitchen)/         # Kitchen display
│   ├── (admin)/           # Admin dashboard
│   └── api/               # API routes
├── components/            # React components
│   ├── auth/              # Auth components
│   ├── menu/              # Menu components
│   ├── cart/              # Cart components
│   ├── checkout/          # Checkout components
│   ├── orders/            # Order components
│   ├── kitchen/           # Kitchen components
│   ├── admin/             # Admin components
│   └── ui/                # ShadCN components
├── lib/
│   ├── auth/              # BetterAuth configuration
│   ├── db/                # Prisma client
│   ├── validations/       # Zod schemas
│   ├── utils/             # Utility functions
│   └── types/             # TypeScript types
├── prisma/
│   └── schema.prisma      # Database schema
└── docs/
    └── ARCHITECTURE.md    # Full architecture documentation
```

## Features

### Phase 1 (Current)
- [x] Database schema design
- [x] Authentication system (BetterAuth)
- [x] Validation schemas (Zod)
- [x] Form patterns (React Hook Form)
- [x] Project structure
- [ ] Menu management (admin)
- [ ] Table management (admin)
- [ ] Dine-in ordering
- [ ] Kitchen order display

### Phase 2
- [ ] Delivery ordering
- [ ] Address management
- [ ] Payment processing
- [ ] Order tracking
- [ ] Push notifications

### Phase 3
- [ ] Kitchen display system
- [ ] Admin analytics
- [ ] Promotions system
- [ ] Multi-restaurant support

## Order Flows

### Dine-In
1. Scan QR code → Table selection
2. Browse menu
3. Add items to cart
4. Checkout → Table/Guests
5. Kitchen receives order
6. Server delivers → Complete

### Delivery
1. Select delivery option
2. Browse menu
3. Add items to cart
4. Checkout → Delivery address
5. Kitchen receives order
6. Driver delivers → Complete

## License

MIT
