import { z } from "zod"

export const createTableSchema = z.object({
  number: z.number().int().positive(),
  label: z.string().optional(),
  capacity: z.number().int().positive(),
  isActive: z.boolean().default(true),
})

export const updateTableSchema = createTableSchema.partial()

export type CreateTableInput = z.infer<typeof createTableSchema>
export type UpdateTableInput = z.infer<typeof updateTableSchema>
