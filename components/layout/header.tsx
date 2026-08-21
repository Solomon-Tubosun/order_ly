"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Home, ShoppingCart, ClipboardList, MenuSquare, Settings, LogOut } from "lucide-react"
import { ProfileDropdown } from "@/components/layout/profile-dropdown"

const navItems = [
  { href: "/customer/menu", label: "Menu", icon: MenuSquare },
  { href: "/customer/cart", label: "Cart", icon: ShoppingCart },
  { href: "/customer/orders", label: "Orders", icon: ClipboardList },
]

export function CustomerHeader() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Home className="h-5 w-5" />
          OrderLy
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={cn("flex items-center gap-1 text-sm font-medium transition-colors hover:text-primary", pathname === item.href ? "text-primary" : "text-muted-foreground")}>
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <ProfileDropdown />
        </div>
      </div>
    </header>
  )
}

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Settings className="h-5 w-5" />
          OrderLy Admin
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          <Link href="/admin/dashboard" className="text-sm font-medium text-muted-foreground hover:text-primary">Dashboard</Link>
          <Link href="/admin/menu" className="text-sm font-medium text-muted-foreground hover:text-primary">Menu</Link>
          <Link href="/admin/tables" className="text-sm font-medium text-muted-foreground hover:text-primary">Tables</Link>
          <Link href="/admin/orders" className="text-sm font-medium text-muted-foreground hover:text-primary">Orders</Link>
          <Link href="/admin/settings" className="text-sm font-medium text-muted-foreground hover:text-primary">Settings</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/api/auth/logout" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive">
            <LogOut className="h-4 w-4" />
            Logout
          </Link>
        </div>
      </div>
    </header>
  )
}

export function KitchenHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <ClipboardList className="h-5 w-5" />
          OrderLy Kitchen
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/api/auth/logout" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive">
            <LogOut className="h-4 w-4" />
            Logout
          </Link>
        </div>
      </div>
    </header>
  )
}
