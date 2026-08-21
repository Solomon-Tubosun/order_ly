import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get("categoryId")

    const restaurant = await prisma.restaurant.findFirst({
      where: { slug: "default" },
      select: { id: true },
    })

    if (!restaurant) {
      console.warn("No restaurant found with slug 'default'")
      return NextResponse.json([])
    }

    const items = await prisma.menuItem.findMany({
      where: {
        restaurantId: restaurant.id,
        ...(categoryId && { categoryId }),
      },
      include: { category: true },
      orderBy: { sortOrder: "asc" },
    })

    console.log("Fetched menu items:", items.length, "for restaurant:", restaurant.id)
    return NextResponse.json(items)
  } catch (e) {
    console.error("Failed to fetch menu items:", e)
    return NextResponse.json({ error: "Failed to load menu items" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await (await import("@/lib/auth")).auth.api.getSession({ headers: request.headers })
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { createMenuItemSchema } = await import("@/lib/validations/menu-item")
    const validated = createMenuItemSchema.parse(body)

    const restaurant = await prisma.restaurant.findFirst({
      where: { slug: "default" },
      select: { id: true },
    })

    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 })
    }

    const item = await prisma.menuItem.create({
      data: { ...validated, restaurantId: restaurant.id },
      include: { category: true },
    })

    return NextResponse.json(item, { status: 201 })
  } catch (e) {
    console.error("Failed to create menu item:", e)
    return NextResponse.json({ error: "Failed to create menu item" }, { status: 500 })
  }
}
