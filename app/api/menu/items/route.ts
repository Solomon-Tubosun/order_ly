import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { createMenuItemSchema } from "@/lib/validations/menu-item"

async function getSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return null
  return session
}

export async function GET(request: NextRequest) {
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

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
}

export async function POST(request: NextRequest) {
  const session = await getSession(request)
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const validated = createMenuItemSchema.parse(body)

  const item = await prisma.menuItem.create({
    data: { ...validated, restaurantId: "default" },
    include: { category: true },
  })

  return NextResponse.json(item, { status: 201 })
}
