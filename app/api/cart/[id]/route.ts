import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { updateCartItemSchema } from "@/lib/validations/cart"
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

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const validated = updateCartItemSchema.parse(body)

    const item = await prisma.cartItem.update({
      where: { id },
      data: {
        quantity: validated.quantity,
        notes: validated.notes || null,
      },
      include: { menuItem: { include: { category: true } } },
    })

    return NextResponse.json(item)
  } catch (e) {
    console.error("PATCH /api/cart/[id] error:", e)
    const message = e instanceof Error ? e.message : "Failed to update cart"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    await prisma.cartItem.delete({
      where: { id, userId },
    })

    return NextResponse.json({ success: true })
  } catch (e) {
    console.error("DELETE /api/cart/[id] error:", e)
    return NextResponse.json({ error: "Failed to remove item" }, { status: 500 })
  }
}
