import { prisma } from "@/lib/db"

export async function getDefaultRestaurantId(): Promise<string> {
  const restaurant = await prisma.restaurant.findFirst({
    where: { slug: "default" },
    select: { id: true },
  })

  if (!restaurant) {
    throw new Error("Default restaurant not found")
  }

  return restaurant.id
}
