"use client"

import { useOrders } from "@/hooks/use-orders"
import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { ClipboardList, ChevronRight } from "lucide-react"
import Link from "next/link"

export default function OrdersPage() {
  const { getOrders } = useOrders()
  const [orders, setOrders] = useState<{ id: string; orderNumber: string; status: string; type: string; total: number; createdAt: string }[]>([])
  const [loading, setLoading] = useState(true)

  const loadOrders = useCallback(async () => {
    setLoading(true)
    const data = await getOrders()
    if (data) setOrders(data)
    setLoading(false)
  }, [getOrders])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadOrders()
  }, [loadOrders])

  const statusVariant: Record<string, "default" | "secondary" | "success" | "warning" | "destructive"> = {
    PENDING: "warning",
    CONFIRMED: "default",
    PREPARING: "default",
    READY: "success",
    COMPLETED: "success",
    CANCELLED: "destructive",
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">My Orders</h1>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="py-4">
                <Skeleton className="h-5 w-1/3 mb-2" />
                <Skeleton className="h-4 w-1/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">No orders yet.</p>
          <Link href="/customer/menu">
            <Button>Browse Menu</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{order.orderNumber}</h3>
                    <Badge variant={statusVariant[order.status] || "default"}>{order.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString()} - {order.type === "DINE_IN" ? "Dine-In" : "Delivery"} - ${Number(order.total).toFixed(2)}
                  </p>
                </div>
                <Link href={`/customer/track/${order.id}`}>
                  <Button variant="outline">
                    Track <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
