import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import { getDefaultRestaurantId } from "@/lib/restaurant"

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

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const { items, type, tableId, deliveryAddressId, notes, guests, serverName } = body as {
      items: { menuItemId: string; quantity: number }[]
      type: "DINE_IN" | "DELIVERY"
      tableId?: string
      deliveryAddressId?: string
      notes?: string
      guests?: number
      serverName?: string
    }

    if (!items?.length) return NextResponse.json({ error: "Order must have items" }, { status: 400 })

    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: items.map((i) => i.menuItemId) } },
    })

    const subtotal = menuItems.reduce((sum, mi) => sum + Number(mi.price), 0)
    const restaurantId = await getDefaultRestaurantId()

    const order = await prisma.order.create({
      data: {
        userId,
        restaurantId,
        type,
        tableId: type === "DINE_IN" ? tableId : null,
        guests: type === "DINE_IN" ? guests : null,
        serverName: type === "DINE_IN" ? serverName : null,
        deliveryAddressId: type === "DELIVERY" ? deliveryAddressId : null,
        notes,
        subtotal,
        tax: 0,
        discount: 0,
        total: subtotal,
        paymentMethod: "CASH",
        paymentStatus: "PENDING",
        orderItems: {
          create: items.map((item) => {
            const menuItem = menuItems.find((m) => m.id === item.menuItemId)!
            return {
              menuItemId: item.menuItemId,
              quantity: item.quantity,
              unitPrice: menuItem.price,
              totalPrice: Number(menuItem.price) * item.quantity,
            }
          }),
        },
      },
      include: { orderItems: { include: { menuItem: true } } },
    })

    await prisma.cartItem.deleteMany({
      where: { userId },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (e) {
    console.error("POST /api/checkout error:", e)
    const message = e instanceof Error ? e.message : "Failed to create order"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
