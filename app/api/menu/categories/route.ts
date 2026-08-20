import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { restaurantId: "default" },
      orderBy: { sortOrder: "asc" },
    })
    return NextResponse.json(categories)
  } catch (e) {
    console.error("Failed to fetch categories:", e)
    return NextResponse.json({ error: "Failed to load menu categories" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await (await import("@/lib/auth")).auth.api.getSession({ headers: request.headers })
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { createCategorySchema } = await import("@/lib/validations/menu")
    const validated = createCategorySchema.parse(body)

    const category = await prisma.category.create({
      data: { ...validated, restaurantId: "default" },
    })

    return NextResponse.json(category, { status: 201 })
  } catch (e) {
    console.error("Failed to create category:", e)
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 })
  }
}
