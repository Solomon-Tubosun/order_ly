import { z } from "zod"

export const createOrderSchema = z.object({
  type: z.enum(["DINE_IN", "DELIVERY"]),
  items: z.array(z.object({
    menuItemId: z.string().min(1),
    quantity: z.number().int().positive(),
    notes: z.string().optional().default(""),
  })).min(1, "Order must have at least one item"),

  tableId: z.string().optional(),
  guests: z.number().int().positive().optional(),
  serverName: z.string().optional(),

  deliveryAddressId: z.string().optional(),
  notes: z.string().max(500).optional(),
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PREPARING", "READY", "COMPLETED", "CANCELLED"]),
  notes: z.string().optional(),
})

export const cancelOrderSchema = z.object({
  reason: z.string().max(500).optional(),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>
export type CancelOrderInput = z.infer<typeof cancelOrderSchema>
