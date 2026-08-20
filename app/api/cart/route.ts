import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { addToCartSchema } from "@/lib/validations/cart"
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

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const items = await prisma.cartItem.findMany({
      where: { userId },
      include: { menuItem: { include: { category: true } } },
      orderBy: { createdAt: "asc" },
    })

    return NextResponse.json({ items })
  } catch (e) {
    console.error("GET /api/cart error:", e)
    return NextResponse.json({ error: "Failed to load cart" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const validated = addToCartSchema.parse(body)

    const item = await prisma.cartItem.upsert({
      where: {
        userId_menuItemId: {
          userId,
          menuItemId: validated.menuItemId,
        },
      },
      update: {
        quantity: { increment: validated.quantity },
        notes: validated.notes || undefined,
      },
      create: {
        userId,
        menuItemId: validated.menuItemId,
        quantity: validated.quantity,
        notes: validated.notes || null,
      },
      include: { menuItem: { include: { category: true } } },
    })

    return NextResponse.json(item, { status: 201 })
  } catch (e) {
    console.error("POST /api/cart error:", e)
    const message = e instanceof Error ? e.message : "Failed to add to cart"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
