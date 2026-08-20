import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"

async function getSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return null
  return session
}

export async function POST(request: NextRequest) {
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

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

  const order = await prisma.order.create({
    data: {
      userId: session.user.id,
      restaurantId: "default",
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
    where: { userId: session.user.id },
  })

  return NextResponse.json(order, { status: 201 })
}
