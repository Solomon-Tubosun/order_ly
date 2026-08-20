"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Dialog, DialogTitle, DialogDescription, DialogContent, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Eye } from "lucide-react"
import type { OrderStatus } from "@/lib/types"

interface OrderItem {
  id: string
  quantity: number
  unitPrice: string
  totalPrice: string
  notes?: string
  menuItem: {
    id: string
    name: string
  }
}

interface Order {
  id: string
  orderNumber: string
  status: OrderStatus
  type: "DINE_IN" | "DELIVERY"
  subtotal: string
  tax: string
  discount: string
  total: string
  paymentMethod: string
  paymentStatus: string
  notes?: string
  customerName?: string
  customerPhone?: string
  createdAt: string
  updatedAt: string
  orderItems: OrderItem[]
  table?: { id: string; number: number; label?: string }
  deliveryAddress?: { id: string; street: string; city: string; state: string; postalCode: string }
}

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PREPARING", label: "Preparing" },
  { value: "READY", label: "Ready" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
]

const STATUS_FLOW: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
}

function getStatusVariant(status: OrderStatus): "default" | "success" | "warning" | "destructive" | "secondary" {
  switch (status) {
    case "PENDING": return "warning"
    case "CONFIRMED": return "default"
    case "PREPARING": return "default"
    case "READY": return "success"
    case "COMPLETED": return "success"
    case "CANCELLED": return "destructive"
    default: return "secondary"
  }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>("ALL")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    let url = "/api/orders?all=true"
    if (statusFilter !== "ALL") {
      url += `&status=${statusFilter}`
    }
    const res = await fetch(url)
    if (res.ok) {
      const data = await res.json()
      setOrders(data)
    }
    setLoading(false)
  }, [statusFilter])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOrders()
  }, [fetchOrders])

  function openDetail(order: Order) {
    setSelectedOrder(order)
    setDetailOpen(true)
  }

  async function updateStatus(orderId: string, status: string) {
    setUpdatingStatus(orderId)
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      await fetchOrders()
      if (selectedOrder?.id === orderId) {
        const updated = await res.json()
        setSelectedOrder(updated)
      }
    }
    setUpdatingStatus(null)
  }

  const filteredOrders = statusFilter === "ALL" ? orders : orders.filter(o => o.status === statusFilter)

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Orders</h1>
        <p className="text-muted-foreground">View and manage all orders.</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Order List</CardTitle>
          <div className="flex items-center gap-2">
            <Label htmlFor="status-filter" className="sr-only">Filter by status</Label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
            >
              <option value="ALL">All Statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : filteredOrders.length === 0 ? (
            <p className="text-muted-foreground">No orders found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.orderNumber}</TableCell>
                    <TableCell>{order.customerName || order.deliveryAddress?.street || "Guest"}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{order.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                    </TableCell>
                    <TableCell>${parseFloat(order.total).toFixed(2)}</TableCell>
                    <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => openDetail(order)}>
                          <Eye className="h-4 w-4" />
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

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogTitle>Order Details</DialogTitle>
        <DialogDescription>
          Order #{selectedOrder?.orderNumber} - {selectedOrder && new Date(selectedOrder.createdAt).toLocaleString()}
        </DialogDescription>
        {selectedOrder && (
          <DialogContent className="space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Customer</p>
                <p className="font-medium">{selectedOrder.customerName || "Guest"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="font-medium">{selectedOrder.customerPhone || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Type</p>
                <p className="font-medium">{selectedOrder.type}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payment</p>
                <p className="font-medium">{selectedOrder.paymentMethod}</p>
              </div>
              {selectedOrder.table && (
                <div>
                  <p className="text-sm text-muted-foreground">Table</p>
                  <p className="font-medium">Table {selectedOrder.table.number}{selectedOrder.table.label ? ` (${selectedOrder.table.label})` : ""}</p>
                </div>
              )}
              {selectedOrder.deliveryAddress && (
                <div>
                  <p className="text-sm text-muted-foreground">Delivery Address</p>
                  <p className="font-medium">{selectedOrder.deliveryAddress.street}, {selectedOrder.deliveryAddress.city}</p>
                </div>
              )}
            </div>

            <Separator />

            <div>
              <h4 className="font-medium mb-2">Order Items</h4>
              <div className="space-y-2">
                {selectedOrder.orderItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <div>
                      <span className="font-medium">{item.menuItem.name}</span>
                      <span className="text-muted-foreground"> x{item.quantity}</span>
                      {item.notes && <span className="text-muted-foreground"> ({item.notes})</span>}
                    </div>
                    <span>${parseFloat(item.totalPrice).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${parseFloat(selectedOrder.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>${parseFloat(selectedOrder.tax).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount</span>
                <span>${parseFloat(selectedOrder.discount).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span>${parseFloat(selectedOrder.total).toFixed(2)}</span>
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="font-medium mb-2">Update Status</h4>
              <div className="flex flex-wrap gap-2">
                {STATUS_FLOW[selectedOrder.status]?.map((nextStatus) => (
                  <Button
                    key={nextStatus}
                    disabled={updatingStatus === selectedOrder.id}
                    onClick={() => updateStatus(selectedOrder.id, nextStatus)}
                  >
                    {updatingStatus === selectedOrder.id ? "Updating..." : `Mark as ${nextStatus}`}
                  </Button>
                ))}
                {STATUS_FLOW[selectedOrder.status]?.length === 0 && (
                  <p className="text-sm text-muted-foreground">No further status transitions available.</p>
                )}
              </div>
            </div>
          </DialogContent>
        )}
        <DialogFooter>
          <DialogClose />
        </DialogFooter>
      </Dialog>
    </div>
  )
}
