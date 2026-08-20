"use client"

import { useCallback } from "react"
import { useToast } from "@/components/ui/toast"
import type { Order } from "@/lib/types"

export function useOrders() {
  const { addToast } = useToast()

  const getOrders = useCallback(async (): Promise<Order[] | null> => {
    const res = await fetch("/api/orders")
    if (!res.ok) return null
    return res.json()
  }, [])

  const getOrder = useCallback(async (id: string): Promise<Order | null> => {
    const res = await fetch(`/api/orders/${id}`)
    if (!res.ok) return null
    return res.json()
  }, [])

  const createOrder = useCallback(async (data: unknown): Promise<Order | null> => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to create order" }))
      addToast({ title: "Error", description: err.error || "Failed to create order", variant: "destructive" })
      return null
    }
    addToast({ title: "Order placed", description: "Your order has been received" })
    return res.json()
  }, [addToast])

  const updateStatus = useCallback(async (id: string, status: string, notes?: string): Promise<Order | null> => {
    const res = await fetch(`/api/orders/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to update status" }))
      addToast({ title: "Error", description: err.error || "Failed to update status", variant: "destructive" })
      return null
    }
    addToast({ title: "Status updated", description: `Order marked as ${status}` })
    return res.json()
  }, [addToast])

  const cancelOrder = useCallback(async (id: string, reason?: string): Promise<boolean> => {
    const res = await fetch(`/api/orders/${id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to cancel order" }))
      addToast({ title: "Error", description: err.error || "Failed to cancel order", variant: "destructive" })
      return false
    }
    addToast({ title: "Order cancelled" })
    return true
  }, [addToast])

  return { getOrders, getOrder, createOrder, updateStatus, cancelOrder }
}
