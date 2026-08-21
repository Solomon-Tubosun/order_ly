import { PrismaClient } from "@prisma/client"
import { env } from "@/lib/env"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
})

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

export async function getDefaultRestaurantId(): Promise<string> {
  const restaurant = await prisma.restaurant.findFirst({
    where: { slug: "default" },
    select: { id: true },
  })

  if (!restaurant) {
    throw new Error("Default restaurant not found. Run prisma db seed to initialize.")
  }

  return restaurant.id
}
