"use client"

import { useMenu } from "@/hooks/use-menu"
import { useCart } from "@/hooks/use-cart"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart } from "lucide-react"
import Image from "next/image"

export default function MenuPage() {
  const { categories, items, loading, error } = useMenu()
  const { addToCart } = useCart()
  const [activeCategory, setActiveCategory] = useState<string>("")
  const [addingId, setAddingId] = useState<string | null>(null)

  const availableCategories = categories.filter((c) => c.isVisible)
  const defaultCategory = availableCategories[0]?.id || ""
  const selectedCategory = activeCategory || defaultCategory

  const categoryItems = items.filter((i) => i.categoryId === selectedCategory && i.isAvailable)

  const handleAddToCart = async (menuItemId: string) => {
    setAddingId(menuItemId)
    await addToCart(menuItemId, 1, "")
    setAddingId(null)
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-destructive">Failed to load menu: {error}</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Our Menu</h1>

      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-10 w-full max-w-md" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <Skeleton className="h-48 w-full rounded-t-lg" />
                <CardContent className="pt-4 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : availableCategories.length === 0 ? (
        <p className="text-muted-foreground">No menu categories available.</p>
      ) : (
        <Tabs value={selectedCategory} onValueChange={setActiveCategory}>
          <TabsList className="mb-6">
            {availableCategories.map((category) => (
              <TabsTrigger key={category.id} value={category.id}>
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {availableCategories.map((category) => (
            <TabsContent key={category.id} value={category.id}>
              {categoryItems.length === 0 ? (
                <p className="text-muted-foreground py-8 text-center">No items in this category.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {categoryItems.map((item) => (
                    <Card key={item.id} className="overflow-hidden flex flex-col">
                      <div className="relative h-48 w-full bg-muted">
                        {item.image ? (
                          <Image src={item.image} alt={item.name} fill className="object-cover" />
                        ) : (
                          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                            No Image
                          </div>
                        )}
                        {item.isPopular && (
                          <Badge className="absolute top-2 right-2" variant="success">Popular</Badge>
                        )}
                      </div>
                      <CardHeader>
                        <CardTitle className="text-lg">{item.name}</CardTitle>
                      </CardHeader>
                      <CardContent className="flex-1">
                        <p className="text-sm text-muted-foreground line-clamp-2">{item.description || "No description"}</p>
                        <p className="text-lg font-semibold mt-2">${Number(item.price).toFixed(2)}</p>
                      </CardContent>
                      <CardFooter>
                        <Button className="w-full" onClick={() => handleAddToCart(item.id)} disabled={addingId === item.id}>
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          {addingId === item.id ? "Adding..." : "Add to Cart"}
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  )
}
