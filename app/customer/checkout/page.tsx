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
import { AlertCircle } from "lucide-react"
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
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="space-y-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground mb-4">Your cart is empty.</p>
        <Link href="/customer/menu">
          <Button>Browse Menu</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Type</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={orderType} onValueChange={(v) => setOrderType(v as "DINE_IN" | "DELIVERY")}>
                <TabsList>
                  <TabsTrigger value="DINE_IN">Dine-In</TabsTrigger>
                  <TabsTrigger value="DELIVERY">Delivery</TabsTrigger>
                </TabsList>
                <TabsContent value="DINE_IN">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Table</Label>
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
                      <Label>Number of Guests</Label>
                      <Input type="number" min="1" value={guests} onChange={(e) => setGuests(e.target.value)} />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="DELIVERY">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Address</Label>
                       <Select value={selectedAddress} onValueChange={(v) => { setSelectedAddress(v); if (v) fetchDeliveryFee() }}>
                        <SelectItem value="">Choose an address</SelectItem>
                        {addresses.map((addr) => (
                          <SelectItem key={addr.id} value={addr.id}>
                            {addr.label}: {addr.street}, {addr.city} - {addr.postalCode}
                          </SelectItem>
                        ))}
                      </Select>
                    </div>
                    {deliveryFeeLoading && <Skeleton className="h-4 w-24" />}
                    {!deliveryFeeLoading && deliveryFee > 0 && (
                      <p className="text-sm text-muted-foreground">Delivery fee: ${deliveryFee.toFixed(2)}</p>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>{item.menuItem.name} x {item.quantity}</span>
                    <span>${(Number(item.menuItem.price) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax (5%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                {orderType === "DELIVERY" && (
                  <div className="flex justify-between text-sm">
                    <span>Delivery Fee</span>
                    <span>${deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Place Order</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <Button
                className="w-full"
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
