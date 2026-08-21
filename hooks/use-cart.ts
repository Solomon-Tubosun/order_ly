"use client"

import { useCallback, useEffect, useState } from "react"
import { useToast } from "@/components/ui/toast"
import type { CartItem } from "@/lib/types"

const CART_KEY = "orderly_cart"

function loadLocalCart(): CartItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

function saveLocalCart(items: CartItem[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(CART_KEY, JSON.stringify(items))
}

export function useCart() {
  const { addToast } = useToast()
  const [items, setItems] = useState<CartItem[]>([])
  const [syncReady, setSyncReady] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(loadLocalCart())
    setSyncReady(true)
  }, [])

  const addToCart = useCallback(async (menuItemId: string, quantity = 1, notes?: string) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.menuItem.id === menuItemId)
      let next: CartItem[]
      if (existing) {
        next = prev.map((i) => (i.menuItem.id === menuItemId ? { ...i, quantity: i.quantity + quantity, notes: notes ?? i.notes ?? "" } : i))
      } else {
        next = [...prev, { id: crypto.randomUUID(), menuItem: { id: menuItemId, name: "", price: 0, categoryId: "", category: { id: "", name: "", description: "", sortOrder: 0, isVisible: true }, isAvailable: true, isPopular: false, sortOrder: 0 }, quantity, notes: notes ?? "" }]
      }
      saveLocalCart(next)
      return next
    })

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ menuItemId, quantity, notes }),
      })
      if (!res.ok) throw new Error("API sync failed")
      const data = await res.json()
      setItems((prev) => {
        const normalized = { ...data, notes: data.notes ?? "" }
        const next = prev.map((i) => (i.menuItem.id === menuItemId ? { ...normalized, menuItem: { ...normalized.menuItem, isAvailable: normalized.menuItem.isAvailable ?? true, isPopular: normalized.menuItem.isPopular ?? false, sortOrder: normalized.menuItem.sortOrder ?? 0 } } : i))
        saveLocalCart(next)
        return next
      })
    } catch {
      // Local storage already updated, API sync failed silently
    }

    addToast({ title: "Added to cart", description: "Item added successfully" })
    return true
  }, [addToast])

  const updateCartItem = useCallback(async (cartItemId: string, quantity: number, notes?: string) => {
    setItems((prev) => {
      const next = prev.map((i) => (i.id === cartItemId ? { ...i, quantity, notes: notes ?? i.notes ?? "" } : i))
      saveLocalCart(next)
      return next
    })

    try {
      const res = await fetch(`/api/cart/${cartItemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity, notes }),
      })
      if (!res.ok) throw new Error("API sync failed")
    } catch {
      // Local storage already updated
    }
  }, [])

  const removeFromCart = useCallback(async (cartItemId: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== cartItemId)
      saveLocalCart(next)
      return next
    })

    try {
      await fetch(`/api/cart/${cartItemId}`, { method: "DELETE" })
    } catch {
      // Local storage already updated
    }

    addToast({ title: "Removed", description: "Item removed from cart" })
    return true
  }, [addToast])

  const getCart = useCallback(async () => {
    const local = loadLocalCart()
    setItems(local)
    return { items: local }
  }, [])

  return { items, syncReady, addToCart, updateCartItem, removeFromCart, getCart }
}

