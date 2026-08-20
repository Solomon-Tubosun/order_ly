"use client"

import { useCart } from "@/hooks/use-cart"
import { useOrders } from "@/hooks/use-orders"
import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Select, SelectItem } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { AlertCircle, CreditCard, MapPin, Users, Receipt } from "lucide-react"
import Link from "next/link"

export default function CheckoutPage() {
  const router = useRouter()
  const { getCart } = useCart()
  const { createOrder } = useOrders()
  const [items, setItems] = useState<{ id: string; menuItem: { id: string; name: string; price: number }; quantity: number }[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [orderType, setOrderType] = useState<"DINE_IN" | "DELIVERY">("DINE_IN")
  const [tables, setTables] = useState<{ id: string; number: number; label?: string; capacity: number; isActive?: boolean }[]>([])
  const [addresses, setAddresses] = useState<{ id: string; label: string; street: string; city: string; postalCode: string }[]>([])
  const [selectedTable, setSelectedTable] = useState<string>("")
  const [selectedAddress, setSelectedAddress] = useState<string>("")
  const [guests, setGuests] = useState("2")
  const [deliveryFee, setDeliveryFee] = useState(0)
  const [deliveryFeeLoading, setDeliveryFeeLoading] = useState(false)

  const loadCart = useCallback(async () => {
    setLoading(true)
    const data = await getCart()
    if (data) setItems(data.items)
    setLoading(false)
  }, [getCart])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCart()
  }, [loadCart])

  useEffect(() => {
    if (orderType === "DINE_IN") {
      fetch("/api/tables")
        .then((res) => res.ok ? res.json() : [])
        .then(setTables)
    } else {
      fetch("/api/addresses")
        .then((res) => res.ok ? res.json() : [])
        .then(setAddresses)
    }
  }, [orderType])

  const fetchDeliveryFee = useCallback(async () => {
    setDeliveryFeeLoading(true)
    try {
      const res = await fetch("/api/restaurant")
      const data = await res.json()
      setDeliveryFee(Number(data.deliveryFee) || 0)
    } catch {
      setDeliveryFee(0)
    } finally {
      setDeliveryFeeLoading(false)
    }
  }, [])

  const handleSubmit = async () => {
    if (items.length === 0) return
    setSubmitting(true)
    const orderData = {
      items: items.map((i) => ({ menuItemId: i.menuItem.id, quantity: i.quantity })),
      type: orderType,
      ...(orderType === "DINE_IN" && { tableId: selectedTable, guests: Number(guests) }),
      ...(orderType === "DELIVERY" && { deliveryAddressId: selectedAddress }),
    }
    const order = await createOrder(orderData)
    if (order) {
      router.push("/customer/orders")
    }
    setSubmitting(false)
  }

  const subtotal = items.reduce((sum, item) => sum + Number(item.menuItem.price) * item.quantity, 0)
  const tax = subtotal * 0.05
  const total = subtotal + tax + (orderType === "DELIVERY" ? deliveryFee : 0)

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="space-y-6">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
          <AlertCircle className="h-8 w-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground text-lg mb-4">Your cart is empty</p>
        <Link href="/customer/menu">
          <Button className="rounded-lg font-semibold">Browse Menu</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Checkout</h1>
        <p className="text-muted-foreground">Complete your order details below</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="rounded-xl border-0 shadow-sm animate-slide-up">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Order Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={orderType} onValueChange={(v) => setOrderType(v as "DINE_IN" | "DELIVERY")}>
                <TabsList className="grid w-full grid-cols-2 rounded-xl bg-muted/50 p-1">
                  <TabsTrigger
                    value="DINE_IN"
                    className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all duration-200"
                  >
                    Dine-In
                  </TabsTrigger>
                  <TabsTrigger
                    value="DELIVERY"
                    className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all duration-200"
                  >
                    Delivery
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="DINE_IN" className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-sm font-medium">
                      <MapPin className="h-4 w-4 text-primary" />
                      Select Table
                    </Label>
                    <Select value={selectedTable} onValueChange={setSelectedTable}>
                      <SelectItem value="">Choose a table</SelectItem>
                      {tables.filter((t) => t.isActive).map((table) => (
                        <SelectItem key={table.id} value={table.id}>
                          Table {table.number} {table.label ? `(${table.label})` : ""} - Capacity: {table.capacity}
                        </SelectItem>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-sm font-medium">
                      <Users className="h-4 w-4 text-primary" />
                      Number of Guests
                    </Label>
                    <Input
                      type="number"
                      min="1"
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="rounded-lg"
                    />
                  </div>
                </TabsContent>
                <TabsContent value="DELIVERY" className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-sm font-medium">
                      <MapPin className="h-4 w-4 text-primary" />
                      Select Address
                    </Label>
                    <Select value={selectedAddress} onValueChange={(v) => { setSelectedAddress(v); if (v) fetchDeliveryFee() }}>
                      <SelectItem value="">Choose an address</SelectItem>
                      {addresses.map((addr) => (
                        <SelectItem key={addr.id} value={addr.id}>
                          {addr.label}: {addr.street}, {addr.city} - {addr.postalCode}
                        </SelectItem>
                      ))}
                    </Select>
                  </div>
                  {deliveryFeeLoading && <Skeleton className="h-5 w-32 rounded-lg" />}
                  {!deliveryFeeLoading && deliveryFee > 0 && (
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      Delivery fee: <span className="font-semibold text-foreground">${deliveryFee.toFixed(2)}</span>
                    </p>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card className="rounded-xl border-0 shadow-sm animate-slide-up" style={{ animationDelay: '100ms' }}>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-primary" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{item.menuItem.name} x {item.quantity}</span>
                    <span className="font-medium">${(Number(item.menuItem.price) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax (5%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                {orderType === "DELIVERY" && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Delivery Fee</span>
                    <span>${deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-xl">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="rounded-xl border-0 shadow-md sticky top-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Place Order
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center font-bold text-xl">
                <span>Total</span>
                <span className="text-primary">${total.toFixed(2)}</span>
              </div>
              <Button
                className="w-full rounded-lg font-semibold text-base py-3 hover:shadow-lg transition-all duration-200"
                onClick={handleSubmit}
                disabled={submitting || (orderType === "DINE_IN" && !selectedTable) || (orderType === "DELIVERY" && !selectedAddress)}
              >
                {submitting ? "Placing Order..." : "Place Order"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
