# OrderLy Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Install Required Packages

```bash
# Core dependencies
npm install prisma @prisma/client better-auth zod react-hook-form @hookform/resolvers clsx tailwind-merge lucide-react

# Dev dependencies
npm install -D @types/node
```

## Step 3: Setup ShadCN

```bash
npx shadcn@latest init
```

Select:
- TypeScript: Yes
- Style: Default
- Base color: Slate
- CSS variables: Yes

## Step 4: Add Required ShadCN Components

```bash
npx shadcn@latest add button input textarea select checkbox radio-group form label card dialog drawer toast sonner table badge skeleton separator tabs accordion scroll-area dropdown-menu popover calendar command avatar
```

## Step 5: Setup Prisma

```bash
npx prisma migrate dev --name init
```

## Step 6: Configure BetterAuth

The auth configuration is already in `lib/auth/index.ts`. Ensure `.env` has:
- `DATABASE_URL`
- `BETTER_AUTH_SECRET`
- `NEXT_PUBLIC_APP_URL`

## Step 7: Add Auth API Route

The route is already set up at `app/api/auth/[...all]/route.ts`.

## Step 8: Update globals.css for ShadCN

Ensure `app/globals.css` includes ShadCN base styles.

## Step 9: Create Auth Pages

Create login and register pages in `app/(auth)/login/page.tsx` and `app/(auth)/register/page.tsx` using the `FormWrapper` component.

## Step 10: Environment Variables

```env
DATABASE_URL="postgresql://user:password@localhost:5432/orderly"
BETTER_AUTH_SECRET="generate-a-secure-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## Verification

```bash
npm run dev
# Open http://localhost:3000
```
