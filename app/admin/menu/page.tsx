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
import { Plus, Pencil, Trash2, Tag, UtensilsCrossed, Search } from "lucide-react"
import { useToast } from "@/components/ui/toast"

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
  const { addToast } = useToast()
  const [categories, setCategories] = useState<Category[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false)
  const [itemDialogOpen, setItemDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [categorySubmitting, setCategorySubmitting] = useState(false)
  const [itemSubmitting, setItemSubmitting] = useState(false)
  const [categorySearch, setCategorySearch] = useState("")
  const [itemSearch, setItemSearch] = useState("")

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
    const res = await fetch("/api/menu/categories", { credentials: "include" })
    if (res.ok) {
      const data = await res.json()
      setCategories(data)
    }
  }

  async function fetchItems() {
    const res = await fetch("/api/menu/items", { credentials: "include" })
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
    setCategorySubmitting(true)
    const url = editingCategory ? `/api/menu/categories/${editingCategory.id}` : "/api/menu/categories"
    const method = editingCategory ? "PATCH" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(categoryForm),
      credentials: "include",
    })

    if (res.ok) {
      await fetchCategories()
      setCategoryDialogOpen(false)
      addToast({ title: editingCategory ? "Category updated" : "Category created", description: editingCategory ? "Changes saved successfully" : "New category added" })
    } else {
      const err = await res.json().catch(() => ({ error: "Failed to save category" }))
      addToast({ title: "Error", description: err.error || "Failed to save category", variant: "destructive" })
    }
    setCategorySubmitting(false)
  }

  async function handleItemSubmit(e: React.FormEvent) {
    e.preventDefault()
    setItemSubmitting(true)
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
      credentials: "include",
    })

    if (res.ok) {
      await fetchItems()
      setItemDialogOpen(false)
      addToast({ title: editingItem ? "Item updated" : "Item created", description: editingItem ? "Changes saved successfully" : "New menu item added" })
    } else {
      const err = await res.json().catch(() => ({ error: "Failed to save item" }))
      addToast({ title: "Error", description: err.error || "Failed to save item", variant: "destructive" })
    }
    setItemSubmitting(false)
  }

  async function handleDeleteCategory(id: string) {
    if (!confirm("Are you sure you want to delete this category?")) return
    const res = await fetch(`/api/menu/categories/${id}`, { method: "DELETE", credentials: "include" })
    if (res.ok) {
      await fetchCategories()
      addToast({ title: "Category deleted", description: "The category has been removed" })
    }
  }

  async function handleDeleteItem(id: string) {
    if (!confirm("Are you sure you want to delete this item?")) return
    const res = await fetch(`/api/menu/items/${id}`, { method: "DELETE", credentials: "include" })
    if (res.ok) {
      await fetchItems()
      addToast({ title: "Item deleted", description: "The item has been removed" })
    }
  }

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(categorySearch.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(categorySearch.toLowerCase()))
  )

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(itemSearch.toLowerCase()) ||
    item.category.name.toLowerCase().includes(itemSearch.toLowerCase())
  )

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight">Menu Management</h1>
        <p className="text-muted-foreground mt-2 text-lg">Manage categories and menu items.</p>
      </div>

      <Tabs defaultValue="categories" className="space-y-6">
        <TabsList className="bg-muted/60 p-1.5 rounded-xl">
          <TabsTrigger value="categories" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Tag className="h-4 w-4 mr-2" />
            Categories
          </TabsTrigger>
          <TabsTrigger value="items" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <UtensilsCrossed className="h-4 w-4 mr-2" />
            Menu Items
          </TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-4">
          <Card className="border-0 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/60">
              <div>
                <CardTitle className="text-xl">Categories</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">{categories.length} total categories</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search categories..."
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                    className="pl-9 w-64 rounded-lg"
                  />
                </div>
                <Button onClick={() => openCategoryDialog()} className="rounded-lg shadow-sm hover:shadow-md transition-shadow">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Category
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {categories.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  <Tag className="h-12 w-12 mx-auto mb-3 opacity-40" />
                  <p className="text-lg">No categories found.</p>
                  <p className="text-sm mt-1">Create your first category to get started.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-6 font-semibold text-muted-foreground">Name</TableHead>
                      <TableHead className="font-semibold text-muted-foreground">Description</TableHead>
                      <TableHead className="font-semibold text-muted-foreground">Sort Order</TableHead>
                      <TableHead className="font-semibold text-muted-foreground">Status</TableHead>
                      <TableHead className="text-right pr-6 font-semibold text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCategories.map((category) => (
                      <TableRow key={category.id} className="group hover:bg-muted/40 transition-colors">
                        <TableCell className="pl-6 font-medium">{category.name}</TableCell>
                        <TableCell className="text-muted-foreground max-w-xs truncate">{category.description || "-"}</TableCell>
                        <TableCell className="text-muted-foreground">{category.sortOrder}</TableCell>
                        <TableCell>
                          <Badge variant={category.isVisible ? "success" : "secondary"} className="rounded-md">
                            {category.isVisible ? "Visible" : "Hidden"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" className="h-8 w-8 p-0 rounded-lg hover:bg-primary/10 hover:text-primary" onClick={() => openCategoryDialog(category)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" className="h-8 w-8 p-0 rounded-lg hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDeleteCategory(category.id)}>
                              <Trash2 className="h-4 w-4" />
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

        <TabsContent value="items" className="space-y-4">
          <Card className="border-0 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/60">
              <div>
                <CardTitle className="text-xl">Menu Items</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">{items.length} total items</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search items..."
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                    className="pl-9 w-64 rounded-lg"
                  />
                </div>
                <Button onClick={() => openItemDialog()} className="rounded-lg shadow-sm hover:shadow-md transition-shadow">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {items.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  <UtensilsCrossed className="h-12 w-12 mx-auto mb-3 opacity-40" />
                  <p className="text-lg">No menu items found.</p>
                  <p className="text-sm mt-1">Add your first menu item to get started.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-6 font-semibold text-muted-foreground">Name</TableHead>
                      <TableHead className="font-semibold text-muted-foreground">Category</TableHead>
                      <TableHead className="font-semibold text-muted-foreground">Price</TableHead>
                      <TableHead className="font-semibold text-muted-foreground">Status</TableHead>
                      <TableHead className="font-semibold text-muted-foreground">Popular</TableHead>
                      <TableHead className="text-right pr-6 font-semibold text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item.id} className="group hover:bg-muted/40 transition-colors">
                        <TableCell className="pl-6 font-medium">{item.name}</TableCell>
                        <TableCell className="text-muted-foreground">{item.category.name}</TableCell>
                         <TableCell className="font-semibold text-primary">₦{parseFloat(item.price).toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={item.isAvailable ? "success" : "secondary"} className="rounded-md">
                            {item.isAvailable ? "Available" : "Unavailable"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {item.isPopular && <Badge variant="warning" className="rounded-md">Popular</Badge>}
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" className="h-8 w-8 p-0 rounded-lg hover:bg-primary/10 hover:text-primary" onClick={() => openItemDialog(item)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" className="h-8 w-8 p-0 rounded-lg hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDeleteItem(item.id)}>
                              <Trash2 className="h-4 w-4" />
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
          <DialogContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="cat-name" className="text-sm font-medium">Name</Label>
              <Input
                id="cat-name"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                required
                className="rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-desc" className="text-sm font-medium">Description</Label>
              <Textarea
                id="cat-desc"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                className="rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-sort" className="text-sm font-medium">Sort Order</Label>
              <Input
                id="cat-sort"
                type="number"
                value={categoryForm.sortOrder}
                onChange={(e) => setCategoryForm({ ...categoryForm, sortOrder: parseInt(e.target.value) || 0 })}
                className="rounded-lg"
              />
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
              <input
                type="checkbox"
                id="cat-visible"
                checked={categoryForm.isVisible}
                onChange={(e) => setCategoryForm({ ...categoryForm, isVisible: e.target.checked })}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              <Label htmlFor="cat-visible" className="text-sm font-medium cursor-pointer">Visible</Label>
            </div>
          </DialogContent>
          <DialogFooter>
            <DialogClose />
            <Button type="submit" disabled={categorySubmitting} className="rounded-lg shadow-sm">
              {categorySubmitting ? "Saving..." : editingCategory ? "Update" : "Create"}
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
          <DialogContent className="space-y-5 max-h-[80vh] overflow-y-auto">
            <div className="space-y-2">
              <Label htmlFor="item-name" className="text-sm font-medium">Name</Label>
              <Input
                id="item-name"
                value={itemForm.name}
                onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                required
                className="rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-desc" className="text-sm font-medium">Description</Label>
              <Textarea
                id="item-desc"
                value={itemForm.description}
                onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                className="rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-price" className="text-sm font-medium">Price</Label>
              <Input
                id="item-price"
                type="number"
                step="0.01"
                value={itemForm.price}
                onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                required
                className="rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-image" className="text-sm font-medium">Image URL</Label>
              <Input
                id="item-image"
                value={itemForm.image}
                onChange={(e) => setItemForm({ ...itemForm, image: e.target.value })}
                className="rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-cat" className="text-sm font-medium">Category</Label>
              <select
                id="item-cat"
                value={itemForm.categoryId}
                onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}
                className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
                required
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-sort" className="text-sm font-medium">Sort Order</Label>
              <Input
                id="item-sort"
                type="number"
                value={itemForm.sortOrder}
                onChange={(e) => setItemForm({ ...itemForm, sortOrder: parseInt(e.target.value) || 0 })}
                className="rounded-lg"
              />
            </div>
            <div className="flex items-center gap-6 p-3 rounded-lg bg-muted/40">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="item-available"
                  checked={itemForm.isAvailable}
                  onChange={(e) => setItemForm({ ...itemForm, isAvailable: e.target.checked })}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                <Label htmlFor="item-available" className="text-sm font-medium cursor-pointer">Available</Label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="item-popular"
                  checked={itemForm.isPopular}
                  onChange={(e) => setItemForm({ ...itemForm, isPopular: e.target.checked })}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                <Label htmlFor="item-popular" className="text-sm font-medium cursor-pointer">Popular</Label>
              </div>
            </div>
          </DialogContent>
          <DialogFooter>
            <DialogClose />
            <Button type="submit" disabled={itemSubmitting} className="rounded-lg shadow-sm">
              {itemSubmitting ? "Saving..." : editingItem ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  )
}
