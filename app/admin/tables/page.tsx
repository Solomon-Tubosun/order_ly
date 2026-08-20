"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Dialog, DialogTitle, DialogDescription, DialogContent, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Plus, Pencil, Trash2 } from "lucide-react"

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

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Tables</h1>
        <p className="text-muted-foreground">Manage restaurant tables.</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Table List</CardTitle>
          <Button onClick={() => openDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            Add Table
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : tables.length === 0 ? (
            <p className="text-muted-foreground">No tables found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Number</TableHead>
                  <TableHead>Label</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tables.map((table) => (
                  <TableRow key={table.id}>
                    <TableCell className="font-medium">Table {table.number}</TableCell>
                    <TableCell>{table.label || "-"}</TableCell>
                    <TableCell>{table.capacity}</TableCell>
                    <TableCell>
                      <Badge variant={table.isActive ? "success" : "secondary"}>
                        {table.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                            <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => openDialog(table)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                            <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => handleDelete(table.id)}>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTitle>{editingTable ? "Edit Table" : "Add Table"}</DialogTitle>
        <DialogDescription>
          {editingTable ? "Update the table details below." : "Create a new restaurant table."}
        </DialogDescription>
        <form onSubmit={handleSubmit}>
          <DialogContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tbl-number">Table Number</Label>
              <Input
                id="tbl-number"
                type="number"
                value={form.number}
                onChange={(e) => setForm({ ...form, number: parseInt(e.target.value) || 1 })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tbl-label">Label</Label>
              <Input
                id="tbl-label"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tbl-capacity">Capacity</Label>
              <Input
                id="tbl-capacity"
                type="number"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: parseInt(e.target.value) || 1 })}
                required
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="tbl-active"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              <Label htmlFor="tbl-active">Active</Label>
            </div>
          </DialogContent>
          <DialogFooter>
            <DialogClose />
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : editingTable ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  )
}
