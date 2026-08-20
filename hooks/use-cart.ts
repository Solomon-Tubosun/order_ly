"use client"

import { useCallback } from "react"
import { useToast } from "@/components/ui/toast"
import type { CartItem } from "@/lib/types"

export function useCart() {
  const { addToast } = useToast()

  const addToCart = useCallback(async (menuItemId: string, quantity = 1, notes?: string) => {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ menuItemId, quantity, notes }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to add to cart" }))
      addToast({ title: "Error", description: err.error || "Failed to add to cart", variant: "destructive" })
      return null
    }
    addToast({ title: "Added to cart", description: "Item added successfully" })
    return res.json()
  }, [addToast])

  const updateCartItem = useCallback(async (cartItemId: string, quantity: number, notes?: string) => {
    const res = await fetch(`/api/cart/${cartItemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity, notes }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to update cart" }))
      addToast({ title: "Error", description: err.error || "Failed to update cart", variant: "destructive" })
      return null
    }
    return res.json()
  }, [addToast])

  const removeFromCart = useCallback(async (cartItemId: string) => {
    const res = await fetch(`/api/cart/${cartItemId}`, { method: "DELETE" })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to remove item" }))
      addToast({ title: "Error", description: err.error || "Failed to remove item", variant: "destructive" })
      return false
    }
    addToast({ title: "Removed", description: "Item removed from cart" })
    return true
  }, [addToast])

  const getCart = useCallback(async () => {
    const res = await fetch("/api/cart")
    if (!res.ok) return null
    return res.json() as Promise<{ items: CartItem[] } | null>
  }, [])

  return { addToCart, updateCartItem, removeFromCart, getCart }
}
