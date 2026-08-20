"use client"

import * as React from "react"
import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"
import { Avatar } from "@/components/ui/avatar"
import { LogOut, Settings, ShoppingBag, ShoppingCart } from "lucide-react"

export function ProfileDropdown() {
  const [open, setOpen] = React.useState(false)
  const router = useRouter()
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await authClient.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full p-1 hover:bg-muted transition-colors"
      >
        <Avatar fallback="U" className="h-8 w-8" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card shadow-lg z-50 overflow-hidden">
          <div className="p-3 border-b border-border">
            <p className="text-sm font-medium">User Menu</p>
            <p className="text-xs text-muted-foreground">Manage your account</p>
          </div>
          <div className="py-1">
            <button
              onClick={() => { router.push("/customer/orders"); setOpen(false) }}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm hover:bg-muted transition-colors"
            >
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
              <span>My Orders</span>
            </button>
            <button
              onClick={() => { router.push("/customer/cart"); setOpen(false) }}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm hover:bg-muted transition-colors"
            >
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              <span>Cart</span>
            </button>
            <button
              onClick={() => { router.push("/profile"); setOpen(false) }}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm hover:bg-muted transition-colors"
            >
              <Settings className="h-4 w-4 text-muted-foreground" />
              <span>Settings</span>
            </button>
          </div>
          <div className="border-t border-border py-1">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
