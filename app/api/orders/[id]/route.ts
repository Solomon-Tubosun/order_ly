import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"

const GUEST_USER_EMAIL = "guest@orderly.local"

async function getOrCreateGuestUser(): Promise<string> {
  const existing = await prisma.user.findUnique({
    where: { email: GUEST_USER_EMAIL },
    select: { id: true },
  })
  if (existing) return existing.id

  const guest = await prisma.user.create({
    data: {
      email: GUEST_USER_EMAIL,
      name: "Guest User",
      role: "CUSTOMER",
    },
    select: { id: true },
  })
  return guest.id
}

async function getUserId(request: NextRequest): Promise<string | null> {
  const session = await auth.api.getSession({ headers: request.headers })
  if (session?.user?.id) return session.user.id

  try {
    return await getOrCreateGuestUser()
  } catch {
    return null
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { id } = await params

    const order = await prisma.order.findFirst({
      where: { id, userId },
      include: {
        orderItems: { include: { menuItem: true } },
        table: true,
        deliveryAddress: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    })

    if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return NextResponse.json(order)
  } catch (e) {
    console.error("GET /api/orders/[id] error:", e)
    return NextResponse.json({ error: "Failed to load order" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const body = await request.json()
    const { updateOrderStatusSchema } = await import("@/lib/validations/order")
    const validated = updateOrderStatusSchema.parse(body)

    const order = await prisma.order.update({
      where: { id },
      data: {
        status: validated.status,
        statusHistory: { create: { status: validated.status, notes: validated.notes } },
      },
      include: { orderItems: { include: { menuItem: true } } },
    })

    return NextResponse.json(order)
  } catch (e) {
    console.error("PATCH /api/orders/[id] error:", e)
    const message = e instanceof Error ? e.message : "Failed to update order"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
