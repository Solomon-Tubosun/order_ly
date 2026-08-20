import { z } from "zod"

export const createRestaurantSchema = z.object({
  name: z.string().min(1, "Restaurant name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email("Invalid email"),
  address: z.string().min(1, "Address is required"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  deliveryFee: z.number().nonnegative().default(0),
  minOrder: z.number().nonnegative().default(0),
  estimatedDeliveryMinutes: z.number().int().positive().default(30),
})

export const updateRestaurantSchema = createRestaurantSchema.partial()

export type CreateRestaurantInput = z.infer<typeof createRestaurantSchema>
export type UpdateRestaurantInput = z.infer<typeof updateRestaurantSchema>
