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
- PostgreSQL 14+ (or Vercel Postgres)
- npm or pnpm

### Local Setup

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
npm run db:seed
```

4. Start the development server
```bash
npm run dev
```

## Deploying to Vercel

### 1. Prepare Your Database

Create a PostgreSQL database using one of these providers:
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres) (recommended)
- [Neon](https://neon.tech)
- [Supabase](https://supabase.com)
- [Railway](https://railway.app)

### 2. Connect to Vercel

1. Push your code to GitHub
2. Import the project in [Vercel Dashboard](https://vercel.com/new)
3. During import, add your `DATABASE_URL` as an environment variable

### 3. Environment Variables

Set these in Vercel Dashboard → Settings → Environment Variables:

| Variable | Value | Required |
|----------|-------|----------|
| `DATABASE_URL` | Your PostgreSQL connection string | Yes |
| `BETTER_AUTH_SECRET` | Generate with `npx auth secret` or `openssl rand -base64 32` | Yes |
| `BETTER_AUTH_URL` | Your Vercel deployment URL (e.g., `https://order-ly.vercel.app`) | Yes |
| `NEXT_PUBLIC_APP_URL` | Your Vercel deployment URL (e.g., `https://order-ly.vercel.app`) | Yes |
| `POSTGRES_URL` | Same as `DATABASE_URL` (if using Vercel Postgres) | No |
| `POSTGRES_PRISMA_URL` | Same as `DATABASE_URL` (if using Vercel Postgres) | No |
| `POSTGRES_URL_NON_POOLING` | Non-pooled connection (if using Vercel Postgres) | No |

### 4. Deploy

Vercel will automatically:
1. Install dependencies
2. Run `prisma generate`
3. Build the Next.js app

### 5. Initialize Database

> **Important**: If your database already has tables (from using `prisma db push`), you need to baseline it first.

#### If your database is NEW:
```bash
# Run migrations and seed data
npx prisma migrate deploy
npm run db:seed
```

#### If your database already has tables:
```bash
# Tell Prisma the initial migration is already applied
npx prisma migrate resolve --applied 20260821141400_init

# Now future migrations will work normally
npx prisma migrate deploy
npm run db:seed
```

#### Using Vercel CLI:
```bash
vercel env pull .env.local
npm run db:baseline
npm run db:seed
```

### Important Notes

- **Images**: Menu item images are stored as URLs. Ensure your image URLs are publicly accessible.
- **Auth**: BetterAuth uses database-backed sessions. The `BETTER_AUTH_SECRET` must be set.
- **Database**: The app uses a single restaurant with slug `default`. Run `db:seed` to initialize it.
- **Serverless**: All API routes are compatible with Vercel Serverless Functions.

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
