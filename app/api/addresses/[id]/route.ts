import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { updateAddressSchema } from "@/lib/validations/address"

async function getSession(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return null
  return session
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const address = await prisma.address.findFirst({
    where: { id, userId: session.user.id },
  })

  if (!address) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(address)
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json()
  const validated = updateAddressSchema.parse(body)

  const address = await prisma.address.update({
    where: { id },
    data: validated,
  })

  return NextResponse.json(address)
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  await prisma.address.delete({ where: { id, userId: session.user.id } })
  return NextResponse.json({ success: true })
}
