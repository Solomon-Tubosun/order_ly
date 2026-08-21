import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import { updateRestaurantSchema } from "@/lib/validations/restaurant"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const slug = searchParams.get("slug") || "default"

  const restaurant = await prisma.restaurant.findFirst({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      logo: true,
      coverImage: true,
      phone: true,
      email: true,
      address: true,
      latitude: true,
      longitude: true,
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

export async function PUT(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const validated = updateRestaurantSchema.parse(body)

  const slug = validated.slug || "default"

  const restaurant = await prisma.restaurant.upsert({
    where: { slug },
    update: validated,
    create: {
      ...validated,
      slug,
      name: validated.name || "OrderLy",
      phone: validated.phone || "",
      email: validated.email || "",
      address: validated.address || "",
      deliveryFee: validated.deliveryFee ?? 0,
      minOrder: validated.minOrder ?? 0,
      estimatedDeliveryMinutes: validated.estimatedDeliveryMinutes ?? 30,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      logo: true,
      coverImage: true,
      phone: true,
      email: true,
      address: true,
      latitude: true,
      longitude: true,
      isOpen: true,
      deliveryFee: true,
      minOrder: true,
      estimatedDeliveryMinutes: true,
    },
  })

  return NextResponse.json({
    ...restaurant,
    deliveryFee: Number(restaurant.deliveryFee),
    minOrder: Number(restaurant.minOrder),
    estimatedDeliveryMinutes: restaurant.estimatedDeliveryMinutes,
  })
}

export async function PATCH(request: NextRequest) {
  return PUT(request)
}
