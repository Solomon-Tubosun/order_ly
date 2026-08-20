import { z } from "zod"

export const createMenuItemSchema = z.object({
  name: z.string().min(1, "Item name is required"),
  description: z.string().max(500).optional(),
  price: z.number().positive("Price must be positive"),
  image: z.string().url("Invalid image URL").optional().or(z.literal("")),
  categoryId: z.string().min(1, "Category is required"),
  isAvailable: z.boolean().default(true),
  isPopular: z.boolean().default(false),
  sortOrder: z.number().int().nonnegative().default(0),
})

export const updateMenuItemSchema = createMenuItemSchema.partial()

export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>
