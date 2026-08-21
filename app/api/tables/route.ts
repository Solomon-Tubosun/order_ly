import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { getDefaultRestaurantId } from "@/lib/restaurant"

async function getSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return null
  return session
}

export async function GET(request: NextRequest) {
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const restaurantId = searchParams.get("restaurantId") || await getDefaultRestaurantId()

  const tables = await prisma.table.findMany({
    where: { restaurantId },
    orderBy: { number: "asc" },
  })

  return NextResponse.json(tables)
}

export async function POST(request: NextRequest) {
  const session = await getSession(request)
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { createTableSchema } = await import("@/lib/validations/table")
  const validated = createTableSchema.parse(body)

  const restaurantId = await getDefaultRestaurantId()

  const table = await prisma.table.create({
    data: { ...validated, restaurantId },
  })

  return NextResponse.json(table, { status: 201 })
}
