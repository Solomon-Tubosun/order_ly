"use client"

import { useMenu } from "@/hooks/use-menu"
import { useCart } from "@/hooks/use-cart"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, UtensilsCrossed } from "lucide-react"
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
    <div className="min-h-screen">
      <div className="bg-gradient-to-b from-primary/10 to-background py-12 px-4">
        <div className="container mx-auto text-center animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
            <UtensilsCrossed className="h-8 w-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3 text-foreground">Our Menu</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Discover our carefully crafted dishes made with the freshest ingredients
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="space-y-6">
            <Skeleton className="h-12 w-full max-w-md mx-auto rounded-full" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-48 w-full" />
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
          <div className="text-center py-16 animate-fade-in">
            <UtensilsCrossed className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-lg">No menu categories available.</p>
          </div>
        ) : (
          <Tabs value={selectedCategory} onValueChange={setActiveCategory}>
            <TabsList className="mb-8 w-full sm:w-auto mx-auto flex flex-wrap justify-center gap-2 bg-transparent p-1 h-auto">
              {availableCategories.map((category) => (
                <TabsTrigger
                  key={category.id}
                  value={category.id}
                  className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all duration-200"
                >
                  {category.name}
                </TabsTrigger>
              ))}
            </TabsList>

            {availableCategories.map((category) => (
              <TabsContent key={category.id} value={category.id} className="animate-slide-up">
                {categoryItems.length === 0 ? (
                  <div className="text-center py-16">
                    <p className="text-muted-foreground text-lg">No items in this category.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categoryItems.map((item) => (
                      <Card
                        key={item.id}
                        className="overflow-hidden flex flex-col rounded-xl border-0 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-card"
                      >
                        <div className="relative h-48 w-full bg-muted/50 rounded-t-xl overflow-hidden">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              className="object-cover transition-transform duration-300 hover:scale-105"
                            />
                          ) : (
                            <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                              No Image
                            </div>
                          )}
                          {item.isPopular && (
                            <Badge className="absolute top-3 right-3 shadow-md" variant="success">Popular</Badge>
                          )}
                        </div>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg font-semibold">{item.name}</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1">
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                            {item.description || "No description"}
                          </p>
                          <p className="text-2xl font-bold text-primary">${Number(item.price).toFixed(2)}</p>
                        </CardContent>
                        <CardFooter>
                          <Button
                            className="w-full rounded-lg font-semibold transition-all duration-200 hover:shadow-md"
                            onClick={() => handleAddToCart(item.id)}
                            disabled={addingId === item.id}
                          >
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
    </div>
  )
}
