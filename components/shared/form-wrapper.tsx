"use client"

import { useForm, type UseFormReturn, type SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

interface FormWrapperProps<T extends z.ZodTypeAny> {
  schema: T
  defaultValues: z.infer<T>
  onSubmit: SubmitHandler<z.infer<T>>
  children: (form: UseFormReturn<z.infer<T>>) => React.ReactNode
  submitLabel?: string
  isLoading?: boolean
}

export function FormWrapper<T extends z.ZodTypeAny>({
  schema,
  defaultValues,
  onSubmit,
  children,
  submitLabel = "Submit",
  isLoading = false,
}: FormWrapperProps<T>) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  })

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {children(form)}
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Submitting..." : submitLabel}
      </Button>
    </form>
  )
}

interface FormFieldProps {
  label: string
  error?: string | { message?: string }
  required?: boolean
  children: React.ReactNode
}

export function FormField({ label, error, required, children }: FormFieldProps) {
  const errorMessage = typeof error === "string" ? error : error?.message
  return (
    <div className="space-y-2">
      <Label className={cn(required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>{label}</Label>
      {children}
      {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
    </div>
  )
}
