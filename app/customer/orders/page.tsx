"use client"

import { useOrders } from "@/hooks/use-orders"
import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { ClipboardList, ChevronRight, Clock, Receipt } from "lucide-react"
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

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      PENDING: "Pending",
      CONFIRMED: "Confirmed",
      PREPARING: "Preparing",
      READY: "Ready",
      COMPLETED: "Completed",
      CANCELLED: "Cancelled",
    }
    return labels[status] || status
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8 animate-fade-in">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary">
          <ClipboardList className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">My Orders</h1>
          <p className="text-muted-foreground">{orders.length} {orders.length === 1 ? 'order' : 'orders'} total</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="rounded-xl border-0 shadow-sm">
              <CardContent className="py-4">
                <Skeleton className="h-5 w-1/3 mb-2" />
                <Skeleton className="h-4 w-1/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
            <ClipboardList className="h-10 w-10 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-lg mb-2">No orders yet</p>
          <p className="text-muted-foreground/70 mb-6">Start exploring our menu and place your first order</p>
          <Link href="/customer/menu">
            <Button className="rounded-lg font-semibold">Browse Menu</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, index) => (
            <Link key={order.id} href={`/customer/track/${order.id}`}>
              <Card
                className="rounded-xl border-0 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer animate-slide-up group"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary shrink-0">
                      <Receipt className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-semibold text-base truncate">Order #{order.orderNumber}</h3>
                        <Badge variant={statusVariant[order.status] || "default"} className="shrink-0">
                          {getStatusLabel(order.status)}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                        <span>{order.type === "DINE_IN" ? "Dine-In" : "Delivery"}</span>
                         <span className="font-semibold text-foreground">₦{Number(order.total).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <span className="text-sm text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      Track Order
                    </span>
                    <ChevronRight className="h-5 w-5 text-primary group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
