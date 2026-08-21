import { z } from "zod"

const envSchema = z.object({
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid URL"),
  BETTER_AUTH_SECRET: z.string().min(1, "BETTER_AUTH_SECRET is required"),
  NEXT_PUBLIC_APP_URL: z.string().url("NEXT_PUBLIC_APP_URL must be a valid URL"),
  POSTGRES_URL: z.string().url().optional().or(z.literal("")),
  POSTGRES_PRISMA_URL: z.string().url().optional().or(z.literal("")),
  POSTGRES_URL_NON_POOLING: z.string().url().optional().or(z.literal("")),
})

export const env = envSchema.parse(process.env)
