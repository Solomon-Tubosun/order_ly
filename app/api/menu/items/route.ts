import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get("categoryId")

    const items = await prisma.menuItem.findMany({
      where: {
        restaurantId: "default",
        ...(categoryId && { categoryId }),
      },
      include: { category: true },
      orderBy: { sortOrder: "asc" },
    })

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

    const item = await prisma.menuItem.create({
      data: { ...validated, restaurantId: "default" },
      include: { category: true },
    })

    return NextResponse.json(item, { status: 201 })
  } catch (e) {
    console.error("Failed to create menu item:", e)
    return NextResponse.json({ error: "Failed to create menu item" }, { status: 500 })
  }
}
