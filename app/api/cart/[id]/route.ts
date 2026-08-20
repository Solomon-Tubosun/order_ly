import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { updateCartItemSchema } from "@/lib/validations/cart"

async function getSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return null
  return session
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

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
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  await prisma.cartItem.delete({
    where: { id, userId: session.user.id },
  })

  return NextResponse.json({ success: true })
}
