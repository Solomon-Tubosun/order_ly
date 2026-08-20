"use client"

import { useEffect, useState, useCallback } from "react"
import type { Category, MenuItem } from "@/lib/types"

export function useMenu() {
  const [categories, setCategories] = useState<Category[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMenu = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [catRes, itemRes] = await Promise.all([
        fetch("/api/menu/categories"),
        fetch("/api/menu/items"),
      ])
      if (!catRes.ok || !itemRes.ok) throw new Error("Failed to load menu")
      const [catData, itemData] = await Promise.all([catRes.json(), itemRes.json()])
      setCategories(catData)
      setItems(itemData)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchMenu()
  }, [fetchMenu])

  const getItemsByCategory = (categoryId: string) => items.filter((i) => i.categoryId === categoryId && i.isAvailable)

  const popularItems = items.filter((i) => i.isPopular && i.isAvailable)

  return { categories, items, loading, error, refetch: fetchMenu, getItemsByCategory, popularItems }
}
