"use client"

import { useCart } from "@/hooks/use-cart"
import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Trash2, Plus, Minus, ShoppingCart, Receipt } from "lucide-react"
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
      <div className="flex items-center gap-3 mb-8 animate-fade-in">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary">
          <ShoppingCart className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Your Cart</h1>
          <p className="text-muted-foreground">{items.length} {items.length === 1 ? 'item' : 'items'} in your cart</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="rounded-xl border-0 shadow-sm">
              <CardContent className="py-4 flex gap-4">
                <Skeleton className="h-16 w-16 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-1/4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
            <ShoppingCart className="h-10 w-10 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-lg mb-2">Your cart is empty</p>
          <p className="text-muted-foreground/70 mb-6">Looks like you haven&apos;t added anything to your cart yet</p>
          <Link href="/customer/menu">
            <Button className="rounded-lg font-semibold">Browse Menu</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, index) => (
              <Card
                key={item.id}
                className="rounded-xl border-0 shadow-sm hover:shadow-md transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="py-4 flex flex-col sm:flex-row gap-4">
                  <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-lg bg-muted/50 overflow-hidden shrink-0">
                    {item.menuItem.image ? (
                      <Image src={item.menuItem.image} alt={item.menuItem.name} width={80} height={80} className="h-full w-full object-cover" unoptimized />
                    ) : (
                      <div className="flex items-center justify-center h-full text-xs text-muted-foreground">No Img</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-base truncate">{item.menuItem.name}</h3>
                    <p className="text-sm text-muted-foreground">${Number(item.menuItem.price).toFixed(2)} each</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="h-8 w-8 rounded-lg p-0"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </Button>
                    <span className="w-10 text-center font-medium">{item.quantity}</span>
                    <Button
                      variant="outline"
                      onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      className="h-8 w-8 rounded-lg p-0"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="text-right min-w-[80px]">
                    <p className="font-semibold text-primary">${(Number(item.menuItem.price) * item.quantity).toFixed(2)}</p>
                  </div>
                  <Button
                    variant="ghost"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0 h-8 w-8 rounded-lg p-0"
                    onClick={() => handleRemove(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-1">
            <Card className="rounded-xl border-0 shadow-md sticky top-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-primary" />
                  <CardTitle>Order Summary</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground truncate pr-2">{item.menuItem.name} x{item.quantity}</span>
                    <span className="font-medium shrink-0">${(Number(item.menuItem.price) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <Separator className="my-3" />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax (5%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              </CardContent>
              <CardFooter className="pt-2">
                <Link href="/customer/checkout" className="w-full">
                  <Button className="w-full rounded-lg font-semibold text-base py-3 hover:shadow-lg transition-all duration-200">
                    Proceed to Checkout
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
