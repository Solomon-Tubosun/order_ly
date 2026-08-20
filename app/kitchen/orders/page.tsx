"use client"

import { useEffect, useState } from "react"
import { Clock, User, MapPin, Phone, Package, ChefHat } from "lucide-react"
import { KitchenHeader } from "@/components/layout/header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useOrders } from "@/hooks/use-orders"
import type { Order } from "@/lib/types"

type StatusTab = "PENDING" | "CONFIRMED" | "PREPARING" | "READY"

const STATUS_CONFIG: Record<StatusTab, { label: string; icon: React.ElementType; badgeVariant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
  PENDING: { label: "Pending", icon: Clock, badgeVariant: "warning" },
  CONFIRMED: { label: "Confirmed", icon: Package, badgeVariant: "default" },
  PREPARING: { label: "Preparing", icon: ChefHat, badgeVariant: "secondary" },
  READY: { label: "Ready", icon: Package, badgeVariant: "success" },
}

const STATUS_ACTIONS: Record<StatusTab, { label: string; nextStatus: StatusTab | "COMPLETED"; variant: "default" | "outline" | "destructive" | "secondary" }> = {
  PENDING: { label: "Confirm", nextStatus: "CONFIRMED", variant: "default" },
  CONFIRMED: { label: "Start Preparing", nextStatus: "PREPARING", variant: "default" },
  PREPARING: { label: "Mark as Ready", nextStatus: "READY", variant: "default" },
  READY: { label: "Complete", nextStatus: "COMPLETED", variant: "secondary" },
}

const ACTIVE_STATUSES: StatusTab[] = ["PENDING", "CONFIRMED", "PREPARING", "READY"]

export default function KitchenOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<StatusTab>("PENDING")
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const { getOrders, updateStatus } = useOrders()

  useEffect(() => {
    let active = true

    async function load() {
      const data = await getOrders()
      if (!active) return
      if (data) {
        setOrders(data.filter((o) => ACTIVE_STATUSES.includes(o.status as StatusTab)))
        setLastUpdated(new Date())
      }
      setLoading(false)
    }

    load()

    const interval = setInterval(load, 30000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [getOrders])

  const getOrdersByStatus = (status: StatusTab) => {
    return orders
      .filter((o) => o.status === status)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  }

  const handleStatusUpdate = async (orderId: string, newStatus: StatusTab | "COMPLETED") => {
    const updated = await updateStatus(orderId, newStatus)
    if (updated) {
      setOrders((prev) => prev.filter((o) => o.id !== orderId))
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  }

  return (
    <>
      <KitchenHeader />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-6">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-5xl font-bold tracking-tight">Kitchen Orders</h1>
              <p className="text-muted-foreground text-2xl mt-2">
                {orders.length} active order{orders.length !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="text-right text-muted-foreground text-lg">
              <p>Last updated: {formatTime(lastUpdated)}</p>
              <p className="text-sm">Auto-refresh: 30s</p>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as StatusTab)} className="w-full">
            <TabsList className="mb-8 h-auto p-2 flex-wrap">
              {ACTIVE_STATUSES.map((status) => {
                const config = STATUS_CONFIG[status]
                const count = getOrdersByStatus(status).length
                return (
                  <TabsTrigger
                    key={status}
                    value={status}
                    className="flex items-center gap-2 px-6 py-4 text-xl data-[state=active]:shadow-md"
                  >
                    <config.icon className="h-6 w-6" />
                    {config.label}
                    {count > 0 && (
                      <Badge variant={config.badgeVariant} className="ml-1 text-sm">
                        {count}
                      </Badge>
                    )}
                  </TabsTrigger>
                )
              })}
            </TabsList>

            {ACTIVE_STATUSES.map((status) => {
              const statusOrders = getOrdersByStatus(status)
              return (
                <TabsContent key={status} value={status} className="mt-0">
                  {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <Card key={i} className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <Skeleton className="h-12 w-32" />
                            <Skeleton className="h-10 w-28" />
                          </div>
                          <Skeleton className="h-8 w-48 mb-4" />
                          <div className="space-y-4">
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-3/4" />
                          </div>
                          <Skeleton className="h-16 w-full mt-6" />
                        </Card>
                      ))}
                    </div>
                  ) : statusOrders.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center py-24 text-muted-foreground">
                      {(() => {
                        const Icon = STATUS_CONFIG[status].icon
                        return (
                          <>
                            <Icon className="h-20 w-20 mb-4 opacity-40" />
                            <p className="text-3xl font-medium">No {STATUS_CONFIG[status].label.toLowerCase()} orders</p>
                          </>
                        )
                      })()}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {statusOrders.map((order) => (
                        <Card key={order.id} className="flex flex-col p-6 hover:shadow-xl transition-shadow border-2">
                          <CardHeader className="p-0 pb-5">
                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <CardTitle className="text-4xl font-bold">#{order.orderNumber}</CardTitle>
                                <CardDescription className="text-xl mt-2">
                                  {order.type === "DINE_IN" && order.table ? (
                                    <span className="flex items-center gap-2">
                                      <MapPin className="h-6 w-6" />
                                      Table {order.table.number}{order.table.label ? ` (${order.table.label})` : ""}
                                    </span>
                                  ) : (
                                    <span className="flex items-center gap-2">
                                      <MapPin className="h-6 w-6" />
                                      {order.type === "DELIVERY" ? "Delivery Order" : order.type}
                                    </span>
                                  )}
                                  {order.customerName && (
                                    <span className="flex items-center gap-2 mt-2">
                                      <User className="h-6 w-6" />
                                      {order.customerName}
                                    </span>
                                  )}
                                  {order.customerPhone && (
                                    <span className="flex items-center gap-2 mt-2">
                                      <Phone className="h-6 w-6" />
                                      {order.customerPhone}
                                    </span>
                                  )}
                                </CardDescription>
                              </div>
                              <Badge variant={STATUS_CONFIG[order.status as StatusTab].badgeVariant} className="text-lg px-4 py-2">
                                {STATUS_CONFIG[order.status as StatusTab].label}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="p-0 flex-1">
                            <div className="space-y-4 mt-2">
                              {order.orderItems.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 text-xl border-b border-border/50 pb-3 last:border-0"
                                >
                                  <div className="flex items-center gap-3">
                                    <span className="font-bold text-3xl text-primary min-w-[3rem]">{item.quantity}x</span>
                                    <span className="font-semibold">{item.menuItem.name}</span>
                                  </div>
                                  {item.notes && (
                                    <span className="text-base text-muted-foreground italic truncate max-w-[280px]" title={item.notes}>
                                      {item.notes}
                                    </span>
                                  )}
                                </div>
                              ))}
                              {order.notes && (
                                <div className="mt-4 p-4 bg-muted/60 rounded-lg">
                                  <p className="text-lg text-muted-foreground">
                                    <span className="font-semibold">Notes:</span> {order.notes}
                                  </p>
                                </div>
                              )}
                            </div>
                          </CardContent>
                          <CardFooter className="p-0 pt-6">
                            <Button
                              className="w-full h-16 text-xl font-bold"
                              variant={STATUS_ACTIONS[order.status as StatusTab]?.variant || "default"}
                              onClick={() =>
                                handleStatusUpdate(order.id, STATUS_ACTIONS[order.status as StatusTab]?.nextStatus || order.status)
                              }
                              disabled={!STATUS_ACTIONS[order.status as StatusTab]}
                            >
                              {STATUS_ACTIONS[order.status as StatusTab]?.label || "Update"}
                            </Button>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>
              )
            })}
          </Tabs>
        </div>
      </main>
    </>
  )
}
