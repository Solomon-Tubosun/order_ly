"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Dialog, DialogTitle, DialogDescription, DialogContent, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Select, SelectItem, SelectLabel } from "@/components/ui/select"
import { Eye, Filter } from "lucide-react"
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

function getPaymentVariant(status: string): "default" | "success" | "warning" | "destructive" | "secondary" {
  switch (status) {
    case "PAID": return "success"
    case "PENDING": return "warning"
    case "FAILED": return "destructive"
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
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight">Orders</h1>
        <p className="text-muted-foreground mt-2 text-lg">View and manage all orders.</p>
      </div>

      <Card className="border-0 shadow-md">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border/60">
          <div>
            <CardTitle className="text-xl">Order List</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {filteredOrders.length} order{filteredOrders.length !== 1 ? "s" : ""} {statusFilter !== "ALL" ? `• ${statusFilter}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectLabel>Filter by status</SelectLabel>
              <SelectItem value="ALL">All Statuses</SelectItem>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-12 text-center text-muted-foreground">
              <p className="text-lg">Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Eye className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p className="text-lg">No orders found.</p>
              <p className="text-sm mt-1">Orders will appear here once customers place them.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6 font-semibold text-muted-foreground">Order #</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Customer</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Type</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Status</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Payment</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Total</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Date</TableHead>
                  <TableHead className="text-right pr-6 font-semibold text-muted-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id} className="group hover:bg-muted/40 transition-colors">
                    <TableCell className="pl-6 font-medium">{order.orderNumber}</TableCell>
                    <TableCell className="text-muted-foreground">{order.customerName || order.deliveryAddress?.street || "Guest"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="rounded-md">{order.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(order.status)} className="rounded-md">{order.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getPaymentVariant(order.paymentStatus)} className="rounded-md">{order.paymentStatus}</Badge>
                    </TableCell>
                     <TableCell className="font-semibold">₦{parseFloat(order.total).toFixed(2)}</TableCell>
                    <TableCell className="text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" className="h-8 w-8 p-0 rounded-lg hover:bg-primary/10 hover:text-primary" onClick={() => openDetail(order)}>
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
          <DialogContent className="space-y-5 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-muted/40">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Customer</p>
                <p className="font-medium">{selectedOrder.customerName || "Guest"}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/40">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Phone</p>
                <p className="font-medium">{selectedOrder.customerPhone || "-"}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/40">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Type</p>
                <Badge variant="outline" className="rounded-md">{selectedOrder.type}</Badge>
              </div>
              <div className="p-3 rounded-lg bg-muted/40">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Payment</p>
                <p className="font-medium">{selectedOrder.paymentMethod}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/40">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Status</p>
                <Badge variant={getStatusVariant(selectedOrder.status)} className="rounded-md">{selectedOrder.status}</Badge>
              </div>
              <div className="p-3 rounded-lg bg-muted/40">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Payment</p>
                <Badge variant={getPaymentVariant(selectedOrder.paymentStatus)} className="rounded-md">{selectedOrder.paymentStatus}</Badge>
              </div>
              {selectedOrder.table && (
                <div className="p-3 rounded-lg bg-muted/40">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Table</p>
                  <p className="font-medium">Table {selectedOrder.table.number}{selectedOrder.table.label ? ` (${selectedOrder.table.label})` : ""}</p>
                </div>
              )}
              {selectedOrder.deliveryAddress && (
                <div className="p-3 rounded-lg bg-muted/40">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Delivery Address</p>
                  <p className="font-medium">{selectedOrder.deliveryAddress.street}, {selectedOrder.deliveryAddress.city}</p>
                </div>
              )}
            </div>

            <Separator />

            <div>
              <h4 className="font-semibold mb-3 text-base">Order Items</h4>
              <div className="space-y-2">
                {selectedOrder.orderItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center p-3 rounded-lg bg-muted/40 text-sm">
                    <div>
                      <span className="font-semibold">{item.menuItem.name}</span>
                      <span className="text-muted-foreground"> x{item.quantity}</span>
                      {item.notes && <span className="text-muted-foreground"> ({item.notes})</span>}
                    </div>
                     <span className="font-semibold">₦{parseFloat(item.totalPrice).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Subtotal</span>
                     <span className="font-medium">₦{parseFloat(selectedOrder.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Tax</span>
                     <span className="font-medium">₦{parseFloat(selectedOrder.tax).toFixed(2)}</span>
              </div>
              {parseFloat(selectedOrder.discount) > 0 && (
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Discount</span>
                   <span className="font-medium text-green-600">-₦{parseFloat(selectedOrder.discount).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between py-2 border-t border-border">
                <span className="font-semibold text-base">Total</span>
                 <span className="font-bold text-base text-primary">₦{parseFloat(selectedOrder.total).toFixed(2)}</span>
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="font-semibold mb-3 text-base">Update Status</h4>
              <div className="flex flex-wrap gap-2">
                {STATUS_FLOW[selectedOrder.status]?.map((nextStatus) => (
                  <Button
                    key={nextStatus}
                    disabled={updatingStatus === selectedOrder.id}
                    onClick={() => updateStatus(selectedOrder.id, nextStatus)}
                    className="rounded-lg shadow-sm"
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
