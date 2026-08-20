import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { updateOrderStatusSchema } from "@/lib/validations/order"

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
  const validated = updateOrderStatusSchema.parse(body)

  const order = await prisma.order.update({
    where: { id },
    data: {
      status: validated.status,
      statusHistory: { create: { status: validated.status, notes: validated.notes } },
    },
  })

  return NextResponse.json(order)
}
