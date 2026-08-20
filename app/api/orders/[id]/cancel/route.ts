import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"

async function getSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return null
  return session
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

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
}
