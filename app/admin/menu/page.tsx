"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Dialog, DialogTitle, DialogDescription, DialogContent, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Plus, Pencil, Trash2 } from "lucide-react"

interface Category {
  id: string
  name: string
  description: string | null
  sortOrder: number
  isVisible: boolean
}

interface MenuItem {
  id: string
  name: string
  description: string | null
  price: string
  image: string | null
  isAvailable: boolean
  isPopular: boolean
  sortOrder: number
  categoryId: string
  category: Category
}

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false)
  const [itemDialogOpen, setItemDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [categoryForm, setCategoryForm] = useState({ name: "", description: "", sortOrder: 0, isVisible: true })
  const [itemForm, setItemForm] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    categoryId: "",
    isAvailable: true,
    isPopular: false,
    sortOrder: 0,
  })

  useEffect(() => {
    fetchCategories()
    fetchItems()
  }, [])

  async function fetchCategories() {
    const res = await fetch("/api/menu/categories")
    if (res.ok) {
      const data = await res.json()
      setCategories(data)
    }
  }

  async function fetchItems() {
    const res = await fetch("/api/menu/items")
    if (res.ok) {
      const data = await res.json()
      setItems(data)
    }
  }

  function openCategoryDialog(category?: Category) {
    if (category) {
      setEditingCategory(category)
      setCategoryForm({
        name: category.name,
        description: category.description || "",
        sortOrder: category.sortOrder,
        isVisible: category.isVisible,
      })
    } else {
      setEditingCategory(null)
      setCategoryForm({ name: "", description: "", sortOrder: 0, isVisible: true })
    }
    setCategoryDialogOpen(true)
  }

  function openItemDialog(item?: MenuItem) {
    if (item) {
      setEditingItem(item)
      setItemForm({
        name: item.name,
        description: item.description || "",
        price: item.price,
        image: item.image || "",
        categoryId: item.categoryId,
        isAvailable: item.isAvailable,
        isPopular: item.isPopular,
        sortOrder: item.sortOrder,
      })
    } else {
      setEditingItem(null)
      setItemForm({
        name: "",
        description: "",
        price: "",
        image: "",
        categoryId: categories[0]?.id || "",
        isAvailable: true,
        isPopular: false,
        sortOrder: 0,
      })
    }
    setItemDialogOpen(true)
  }

  async function handleCategorySubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    const url = editingCategory ? `/api/menu/categories/${editingCategory.id}` : "/api/menu/categories"
    const method = editingCategory ? "PATCH" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(categoryForm),
    })

    if (res.ok) {
      await fetchCategories()
      setCategoryDialogOpen(false)
    }
    setSubmitting(false)
  }

  async function handleItemSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    const url = editingItem ? `/api/menu/items/${editingItem.id}` : "/api/menu/items"
    const method = editingItem ? "PATCH" : "POST"

    const payload = {
      ...itemForm,
      price: parseFloat(itemForm.price),
    }

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      await fetchItems()
      setItemDialogOpen(false)
    }
    setSubmitting(false)
  }

  async function handleDeleteCategory(id: string) {
    if (!confirm("Are you sure you want to delete this category?")) return
    const res = await fetch(`/api/menu/categories/${id}`, { method: "DELETE" })
    if (res.ok) await fetchCategories()
  }

  async function handleDeleteItem(id: string) {
    if (!confirm("Are you sure you want to delete this item?")) return
    const res = await fetch(`/api/menu/items/${id}`, { method: "DELETE" })
    if (res.ok) await fetchItems()
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Menu Management</h1>
        <p className="text-muted-foreground">Manage categories and menu items.</p>
      </div>

      <Tabs defaultValue="categories" className="space-y-4">
        <TabsList>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="items">Menu Items</TabsTrigger>
        </TabsList>

        <TabsContent value="categories">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Categories</CardTitle>
              <Button onClick={() => openCategoryDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </CardHeader>
            <CardContent>
              {categories.length === 0 ? (
                <p className="text-muted-foreground">No categories found.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Sort Order</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell className="font-medium">{category.name}</TableCell>
                        <TableCell>{category.description || "-"}</TableCell>
                        <TableCell>{category.sortOrder}</TableCell>
                        <TableCell>
                          <Badge variant={category.isVisible ? "success" : "secondary"}>
                            {category.isVisible ? "Visible" : "Hidden"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => openCategoryDialog(category)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => handleDeleteCategory(category.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="items">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Menu Items</CardTitle>
              <Button onClick={() => openItemDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </CardHeader>
            <CardContent>
              {items.length === 0 ? (
                <p className="text-muted-foreground">No menu items found.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Popular</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.category.name}</TableCell>
                        <TableCell>${parseFloat(item.price).toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={item.isAvailable ? "success" : "secondary"}>
                            {item.isAvailable ? "Available" : "Unavailable"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {item.isPopular && <Badge variant="warning">Popular</Badge>}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => openItemDialog(item)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => handleDeleteItem(item.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
        <DialogTitle>{editingCategory ? "Edit Category" : "Add Category"}</DialogTitle>
        <DialogDescription>
          {editingCategory ? "Update the category details below." : "Create a new menu category."}
        </DialogDescription>
        <form onSubmit={handleCategorySubmit}>
          <DialogContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Name</Label>
              <Input
                id="cat-name"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-sort">Sort Order</Label>
              <Input
                id="cat-sort"
                type="number"
                value={categoryForm.sortOrder}
                onChange={(e) => setCategoryForm({ ...categoryForm, sortOrder: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="cat-visible"
                checked={categoryForm.isVisible}
                onChange={(e) => setCategoryForm({ ...categoryForm, isVisible: e.target.checked })}
              />
              <Label htmlFor="cat-visible">Visible</Label>
            </div>
          </DialogContent>
          <DialogFooter>
            <DialogClose />
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : editingCategory ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <DialogTitle>{editingItem ? "Edit Item" : "Add Item"}</DialogTitle>
        <DialogDescription>
          {editingItem ? "Update the menu item details below." : "Create a new menu item."}
        </DialogDescription>
        <form onSubmit={handleItemSubmit}>
          <DialogContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="item-name">Name</Label>
              <Input
                id="item-name"
                value={itemForm.name}
                onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-desc">Description</Label>
              <Textarea
                id="item-desc"
                value={itemForm.description}
                onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-price">Price</Label>
              <Input
                id="item-price"
                type="number"
                step="0.01"
                value={itemForm.price}
                onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-image">Image URL</Label>
              <Input
                id="item-image"
                value={itemForm.image}
                onChange={(e) => setItemForm({ ...itemForm, image: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-cat">Category</Label>
              <select
                id="item-cat"
                value={itemForm.categoryId}
                onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                required
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-sort">Sort Order</Label>
              <Input
                id="item-sort"
                type="number"
                value={itemForm.sortOrder}
                onChange={(e) => setItemForm({ ...itemForm, sortOrder: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="item-available"
                  checked={itemForm.isAvailable}
                  onChange={(e) => setItemForm({ ...itemForm, isAvailable: e.target.checked })}
                />
                <Label htmlFor="item-available">Available</Label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="item-popular"
                  checked={itemForm.isPopular}
                  onChange={(e) => setItemForm({ ...itemForm, isPopular: e.target.checked })}
                />
                <Label htmlFor="item-popular">Popular</Label>
              </div>
            </div>
          </DialogContent>
          <DialogFooter>
            <DialogClose />
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : editingItem ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  )
}
