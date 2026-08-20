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

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const body = await request.json()
    const { reason } = body as { reason?: string }

    const order = await prisma.order.update({
      where: { id },
      data: {
        status: "CANCELLED",
        statusHistory: { create: { status: "CANCELLED", notes: reason } },
      },
    })

    return NextResponse.json(order)
  } catch (e) {
    console.error("POST /api/orders/[id]/cancel error:", e)
    return NextResponse.json({ error: "Failed to cancel order" }, { status: 500 })
  }
}
