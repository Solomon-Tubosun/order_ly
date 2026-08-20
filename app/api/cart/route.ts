import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { addToCartSchema } from "@/lib/validations/cart"

async function getSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return null
  return session
}

export async function GET(request: NextRequest) {
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const items = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: { menuItem: { include: { category: true } } },
    orderBy: { createdAt: "asc" },
  })

  return NextResponse.json({ items })
}

export async function POST(request: NextRequest) {
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json()
  const validated = addToCartSchema.parse(body)

  const item = await prisma.cartItem.upsert({
    where: {
      userId_menuItemId: {
        userId: session.user.id,
        menuItemId: validated.menuItemId,
      },
    },
    update: {
      quantity: { increment: validated.quantity },
      notes: validated.notes || undefined,
    },
    create: {
      userId: session.user.id,
      menuItemId: validated.menuItemId,
      quantity: validated.quantity,
      notes: validated.notes || null,
    },
    include: { menuItem: { include: { category: true } } },
  })

  return NextResponse.json(item, { status: 201 })
}
