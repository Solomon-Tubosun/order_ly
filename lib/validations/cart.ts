import { z } from "zod"

export const addToCartSchema = z.object({
  menuItemId: z.string().min(1),
  quantity: z.number().int().positive().default(1),
  notes: z.string().max(200).optional().default(""),
})

export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive(),
  notes: z.string().max(200).optional().default(""),
})

export type AddToCartInput = z.infer<typeof addToCartSchema>
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>
