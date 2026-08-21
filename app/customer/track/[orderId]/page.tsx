"use client"

import { useOrders } from "@/hooks/use-orders"
import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { AlertCircle, Clock, CheckCircle, ChefHat, Package, UtensilsCrossed, MapPin, Users, ArrowLeft, Receipt } from "lucide-react"
import type { Order } from "@/lib/types"
import Link from "next/link"
import Image from "next/image"

const statusSteps = ["PENDING", "CONFIRMED", "PREPARING", "READY", "COMPLETED"]
const cancelledSteps: string[] = []

const statusIcons: Record<string, React.ReactNode> = {
  PENDING: <Clock className="h-5 w-5" />,
  CONFIRMED: <CheckCircle className="h-5 w-5" />,
  PREPARING: <ChefHat className="h-5 w-5" />,
  READY: <Package className="h-5 w-5" />,
  COMPLETED: <UtensilsCrossed className="h-5 w-5" />,
  CANCELLED: <AlertCircle className="h-5 w-5" />,
}

const statusLabels: Record<string, string> = {
  PENDING: "Order Received",
  CONFIRMED: "Order Confirmed",
  PREPARING: "Preparing",
  READY: "Ready",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700 border-yellow-200",
  CONFIRMED: "bg-blue-100 text-blue-700 border-blue-200",
  PREPARING: "bg-orange-100 text-orange-700 border-orange-200",
  READY: "bg-green-100 text-green-700 border-green-200",
  COMPLETED: "bg-green-100 text-green-700 border-green-200",
  CANCELLED: "bg-red-100 text-red-700 border-red-200",
}

export default function TrackOrderPage() {
  const params = useParams()
  const { getOrder } = useOrders()
  const [order, setOrder] = useState<(Order & {
    table?: { id: string; number: number; label?: string }
    deliveryAddress?: { id: string; street: string; city: string; postalCode: string }
    statusHistory?: { id: string; status: string; notes?: string; createdAt: string }[]
    orderItems: { id: string; quantity: number; menuItem: { id: string; name: string; price: number; image?: string } }[]
  }) | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const loadOrder = async () => {
      if (!params.orderId) return
      setLoading(true)
      setError(false)
      const data = await getOrder(params.orderId as string)
      if (data) {
        setOrder(data as Order)
      } else {
        setError(true)
      }
      setLoading(false)
    }
    loadOrder()
  }, [params.orderId, getOrder])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="space-y-6">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
          <AlertCircle className="h-8 w-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground text-lg mb-4">Order not found</p>
        <Link href="/customer/orders">
          <Button className="rounded-lg font-semibold">Back to Orders</Button>
        </Link>
      </div>
    )
  }

  const activeSteps = order.status === "CANCELLED" ? cancelledSteps : statusSteps
  const currentStepIndex = activeSteps.indexOf(order.status)
  const isCancelled = order.status === "CANCELLED"

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-b from-primary/10 to-background py-10 px-4">
        <div className="container mx-auto text-center animate-fade-in">
          <Link href="/customer/orders" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-4">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Orders
          </Link>
          <div className={`inline-flex items-center justify-center w-14 h-14 rounded-full mb-4 ${statusColors[order.status]}`}>
            {statusIcons[order.status]}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Order #{order.orderNumber}</h1>
          <p className="text-muted-foreground text-lg capitalize">{statusLabels[order.status] || order.status.replace(/_/g, " ")}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="rounded-xl border-0 shadow-md animate-slide-up">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Order Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isCancelled ? (
                  <div className="text-center py-8">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${statusColors[order.status]}`}>
                      {statusIcons[order.status]}
                    </div>
                    <p className="text-lg font-semibold mb-1">Order Cancelled</p>
                    <p className="text-muted-foreground">This order has been cancelled.</p>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute top-5 left-5 right-5 h-0.5 bg-muted">
                      <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{ width: `${((currentStepIndex + 1) / activeSteps.length) * 100}%` }}
                      />
                    </div>
                    <div className="relative flex justify-between">
                      {activeSteps.map((step, index) => {
                        const isCompleted = index <= currentStepIndex
                        const isCurrent = index === currentStepIndex
                        return (
                          <div key={step} className="flex flex-col items-center gap-2">
                            <div
                              className={`relative z-10 flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                                isCompleted
                                  ? "bg-primary border-primary text-primary-foreground shadow-md"
                                  : "bg-background border-muted-foreground/30 text-muted-foreground"
                              }`}
                            >
                              {statusIcons[step]}
                            </div>
                            <span
                              className={`text-xs font-medium text-center transition-colors duration-300 ${
                                isCurrent ? "text-primary font-semibold" : "text-muted-foreground"
                              }`}
                            >
                              {statusLabels[step]}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-xl border-0 shadow-md animate-slide-up" style={{ animationDelay: '100ms' }}>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <UtensilsCrossed className="h-5 w-5 text-primary" />
                  Order Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {order.orderItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 rounded-lg bg-muted/50 overflow-hidden shrink-0">
                          {item.menuItem.image ? (
                            <Image src={item.menuItem.image} alt={item.menuItem.name} fill className="object-cover" unoptimized />
                          ) : (
                            <div className="flex items-center justify-center h-full text-xs text-muted-foreground">No Img</div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{item.menuItem.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                      </div>
                       <p className="font-semibold text-sm">₦{(Number(item.menuItem.price) * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                  <Separator className="my-3" />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                     <span className="text-primary">₦{Number(order.total).toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="rounded-xl border-0 shadow-md animate-slide-up" style={{ animationDelay: '200ms' }}>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Order Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Order Type</p>
                  <Badge variant={order.type === "DINE_IN" ? "default" : "secondary"} className="rounded-full">
                    {order.type === "DINE_IN" ? "Dine-In" : "Delivery"}
                  </Badge>
                </div>
                {order.table && (
                  <div className="flex items-start gap-2">
                    <Users className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Table</p>
                      <p className="text-sm font-medium">Table {order.table.number}{order.table.label ? ` (${order.table.label})` : ""}</p>
                    </div>
                  </div>
                )}
                {order.deliveryAddress && (
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Delivery Address</p>
                      <p className="text-sm font-medium">{order.deliveryAddress.street}, {order.deliveryAddress.city}</p>
                      <p className="text-sm text-muted-foreground">{order.deliveryAddress.postalCode}</p>
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Order Date</p>
                  <p className="text-sm font-medium">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Status</p>
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${statusColors[order.status]}`}>
                    {statusIcons[order.status]}
                    {statusLabels[order.status] || order.status}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-xl border-0 shadow-md animate-slide-up" style={{ animationDelay: '300ms' }}>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-primary" />
                  Payment Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                   <span>₦{Number(order.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                   <span>₦{Number(order.tax).toFixed(2)}</span>
                </div>
                {Number(order.discount) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Discount</span>
                     <span className="text-green-600">-₦{Number(order.discount).toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                   <span className="text-primary">₦{Number(order.total).toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
