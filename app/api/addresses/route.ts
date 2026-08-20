import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { createAddressSchema } from "@/lib/validations/address"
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

    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: "desc" },
    })

    return NextResponse.json(addresses)
  } catch (e) {
    console.error("GET /api/addresses error:", e)
    return NextResponse.json({ error: "Failed to load addresses" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId(request)
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const validated = createAddressSchema.parse(body)

    const address = await prisma.address.create({
      data: { ...validated, userId },
    })

    return NextResponse.json(address, { status: 201 })
  } catch (e) {
    console.error("POST /api/addresses error:", e)
    const message = e instanceof Error ? e.message : "Failed to create address"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
