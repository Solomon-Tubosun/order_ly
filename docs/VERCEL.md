# Vercel Deployment Guide

## Environment Variables

Set these in your Vercel project settings:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string (use Vercel Postgres or external) |
| `BETTER_AUTH_SECRET` | Generate with `openssl rand -base64 32` |
| `NEXT_PUBLIC_APP_URL` | Your production URL (e.g., `https://order-ly.vercel.app`) |

## Database Setup

After first deploy, run migrations:

```bash
vercel env pull .env.local
npx prisma migrate deploy
npx prisma db seed  # optional
```

## Known Issues

- **BetterAuth warnings during build**: These are expected if `BETTER_AUTH_SECRET` isn't set during build. They don't fail the build and will resolve in production once env vars are configured.
- **`next-server.js.nft.json` error**: Fixed by removing explicit `output: "standalone"` from `next.config.ts`. Vercel's Next.js builder handles this automatically.

## Deployment Checklist

- [ ] Add PostgreSQL database (Vercel Postgres recommended)
- [ ] Set all environment variables in Vercel dashboard
- [ ] Run `npx prisma migrate deploy` after first deploy
- [ ] Verify auth endpoints at `/api/auth/[...all]`
- [ ] Test menu and order flows
