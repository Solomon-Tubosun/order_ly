"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authClient.getSession().then(() => {
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [router])

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>

  return <>{children}</>
}
