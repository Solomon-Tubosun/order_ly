"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Dialog, DialogTitle, DialogDescription, DialogContent, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Plus, Pencil, Trash2, Search, Grid3X3 } from "lucide-react"

interface Table {
  id: string
  number: number
  label: string | null
  capacity: number
  qrCode: string | null
  isActive: boolean
}

export default function TablesPage() {
  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTable, setEditingTable] = useState<Table | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ number: 1, label: "", capacity: 4, isActive: true })
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetchTables()
  }, [])

  async function fetchTables() {
    const res = await fetch("/api/tables")
    if (res.ok) {
      const data = await res.json()
      setTables(data)
    }
    setLoading(false)
  }

  function openDialog(table?: Table) {
    if (table) {
      setEditingTable(table)
      setForm({ number: table.number, label: table.label || "", capacity: table.capacity, isActive: table.isActive })
    } else {
      setEditingTable(null)
      setForm({ number: tables.length > 0 ? Math.max(...tables.map(t => t.number)) + 1 : 1, label: "", capacity: 4, isActive: true })
    }
    setDialogOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    const url = editingTable ? `/api/tables/${editingTable.id}` : "/api/tables"
    const method = editingTable ? "PATCH" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })

    if (res.ok) {
      await fetchTables()
      setDialogOpen(false)
    }
    setSubmitting(false)
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this table?")) return
    const res = await fetch(`/api/tables/${id}`, { method: "DELETE" })
    if (res.ok) await fetchTables()
  }

  const filteredTables = tables.filter((t) =>
    `Table ${t.number}${t.label ? ` ${t.label}` : ""}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight">Tables</h1>
        <p className="text-muted-foreground mt-2 text-lg">Manage restaurant tables.</p>
      </div>

      <Card className="border-0 shadow-md">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border/60">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              <Grid3X3 className="h-5 w-5 text-primary" />
              Table List
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{tables.length} total tables, {tables.filter(t => t.isActive).length} active</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tables..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 w-64 rounded-lg"
              />
            </div>
            <Button onClick={() => openDialog()} className="rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <Plus className="h-4 w-4 mr-2" />
              Add Table
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-12 text-center text-muted-foreground">
              <p className="text-lg">Loading tables...</p>
            </div>
          ) : tables.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Grid3X3 className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p className="text-lg">No tables found.</p>
              <p className="text-sm mt-1">Create your first table to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6 font-semibold text-muted-foreground">Number</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Label</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Capacity</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Status</TableHead>
                  <TableHead className="text-right pr-6 font-semibold text-muted-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTables.map((table) => (
                  <TableRow key={table.id} className="group hover:bg-muted/40 transition-colors">
                    <TableCell className="pl-6 font-medium">Table {table.number}</TableCell>
                    <TableCell className="text-muted-foreground">{table.label || "-"}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-semibold">{table.capacity}</span>
                        <span className="text-muted-foreground text-sm">seats</span>
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={table.isActive ? "success" : "secondary"} className="rounded-md">
                        {table.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" className="h-8 w-8 p-0 rounded-lg hover:bg-primary/10 hover:text-primary" onClick={() => openDialog(table)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" className="h-8 w-8 p-0 rounded-lg hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(table.id)}>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTitle>{editingTable ? "Edit Table" : "Add Table"}</DialogTitle>
        <DialogDescription>
          {editingTable ? "Update the table details below." : "Create a new restaurant table."}
        </DialogDescription>
        <form onSubmit={handleSubmit}>
          <DialogContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="tbl-number" className="text-sm font-medium">Table Number</Label>
              <Input
                id="tbl-number"
                type="number"
                value={form.number}
                onChange={(e) => setForm({ ...form, number: parseInt(e.target.value) || 1 })}
                required
                className="rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tbl-label" className="text-sm font-medium">Label</Label>
              <Input
                id="tbl-label"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="e.g., Window, Patio"
                className="rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tbl-capacity" className="text-sm font-medium">Capacity</Label>
              <Input
                id="tbl-capacity"
                type="number"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: parseInt(e.target.value) || 1 })}
                required
                className="rounded-lg"
              />
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
              <input
                type="checkbox"
                id="tbl-active"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              <Label htmlFor="tbl-active" className="text-sm font-medium cursor-pointer">Active</Label>
            </div>
          </DialogContent>
          <DialogFooter>
            <DialogClose />
            <Button type="submit" disabled={submitting} className="rounded-lg shadow-sm">
              {submitting ? "Saving..." : editingTable ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  )
}
