import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"

async function getSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return null
  return session
}

export async function GET(request: NextRequest) {
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")
  const all = searchParams.get("all")

  const where: Record<string, unknown> = {
    ...(status && { status }),
  }

  if (all !== "true") {
    where.userId = session.user.id
  }

  const orders = await prisma.order.findMany({
    where,
    include: {
      orderItems: { include: { menuItem: true } },
      table: true,
      deliveryAddress: true,
      statusHistory: { orderBy: { createdAt: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(orders)
}
