import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { updateAddressSchema } from "@/lib/validations/address"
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
    const { id } = await params
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const address = await prisma.address.findFirst({
      where: { id, userId },
    })

    if (!address) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return NextResponse.json(address)
  } catch (e) {
    console.error("GET /api/addresses/[id] error:", e)
    return NextResponse.json({ error: "Failed to load address" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const validated = updateAddressSchema.parse(body)

    const address = await prisma.address.update({
      where: { id },
      data: validated,
    })

    return NextResponse.json(address)
  } catch (e) {
    console.error("PATCH /api/addresses/[id] error:", e)
    const message = e instanceof Error ? e.message : "Failed to update address"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    await prisma.address.delete({ where: { id, userId } })
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error("DELETE /api/addresses/[id] error:", e)
    return NextResponse.json({ error: "Failed to delete address" }, { status: 500 })
  }
}
