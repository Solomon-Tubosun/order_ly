"use client"

import { useCart } from "@/hooks/use-cart"
import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Trash2, Plus, Minus, ShoppingCart } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function CartPage() {
  const { getCart, updateCartItem, removeFromCart } = useCart()
  const [items, setItems] = useState<{ id: string; menuItem: { id: string; name: string; price: number; image?: string }; quantity: number; notes?: string }[]>([])
  const [loading, setLoading] = useState(true)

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

  const handleQuantityChange = async (cartItemId: string, newQuantity: number) => {
    if (newQuantity < 1) return
    const updated = await updateCartItem(cartItemId, newQuantity)
    if (updated) setItems((prev) => prev.map((item) => (item.id === cartItemId ? { ...item, quantity: newQuantity } : item)))
  }

  const handleRemove = async (cartItemId: string) => {
    const success = await removeFromCart(cartItemId)
    if (success) setItems((prev) => prev.filter((item) => item.id !== cartItemId))
  }

  const subtotal = items.reduce((sum, item) => sum + Number(item.menuItem.price) * item.quantity, 0)
  const tax = subtotal * 0.05
  const total = subtotal + tax

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Your Cart</h1>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="py-4 flex gap-4">
                <Skeleton className="h-16 w-16 rounded" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-1/4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">Your cart is empty.</p>
          <Link href="/customer/menu">
            <Button>Browse Menu</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <Card key={item.id}>
                <CardContent className="py-4 flex flex-col sm:flex-row gap-4">
                  <div className="relative h-16 w-16 rounded bg-muted overflow-hidden shrink-0">
                    {item.menuItem.image ? (
                      <Image src={item.menuItem.image} alt={item.menuItem.name} width={64} height={64} className="h-full w-full object-cover" unoptimized />
                    ) : (
                      <div className="flex items-center justify-center h-full text-xs text-muted-foreground">No Img</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">{item.menuItem.name}</h3>
                    <p className="text-sm text-muted-foreground">${Number(item.menuItem.price).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => handleQuantityChange(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <Button variant="outline" onClick={() => handleQuantityChange(item.id, item.quantity + 1)}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${(Number(item.menuItem.price) * item.quantity).toFixed(2)}</p>
                  </div>
                  <Button variant="ghost" className="text-destructive shrink-0" onClick={() => handleRemove(item.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax (5%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Link href="/customer/checkout" className="w-full">
                  <Button className="w-full">Proceed to Checkout</Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
