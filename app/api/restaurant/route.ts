import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const slug = searchParams.get("slug") || "default"

  const restaurant = await prisma.restaurant.findFirst({
    where: { slug },
    select: {
      id: true,
      name: true,
      description: true,
      isOpen: true,
      deliveryFee: true,
      minOrder: true,
      estimatedDeliveryMinutes: true,
    },
  })

  if (!restaurant) {
    return NextResponse.json({ name: "OrderLy", description: "Experience seamless dining with OrderLy.", isOpen: true, deliveryFee: 0, minOrder: 0, estimatedDeliveryMinutes: 30 })
  }

  return NextResponse.json({
    ...restaurant,
    deliveryFee: Number(restaurant.deliveryFee),
    minOrder: Number(restaurant.minOrder),
    estimatedDeliveryMinutes: restaurant.estimatedDeliveryMinutes,
  })
}
