"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { Input } from "@/components/ui/input"
import { FormField, FormWrapper } from "@/components/shared/form-wrapper"
import { z } from "zod"
import { useToast } from "@/components/ui/toast"
import { UtensilsCrossed } from "lucide-react"

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
})

export default function RegisterPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [loading, setLoading] = useState(false)

  const onSubmit = async (data: z.infer<typeof registerSchema>) => {
    setLoading(true)
    try {
      await authClient.signUp.email({
        email: data.email,
        password: data.password,
        name: data.name,
      })
      addToast({ title: "Account created", description: "You can now sign in" })
      router.push("/login")
    } catch {
      addToast({ title: "Registration failed", description: "Could not create account", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-xl">
          <div className="flex flex-col items-center space-y-4 mb-8">
            <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 shadow-lg">
              <UtensilsCrossed className="h-8 w-8 text-white" />
            </div>
            <div className="text-center">
              <h1 className="text-3xl font-bold tracking-tight">Create an account</h1>
              <p className="text-muted-foreground mt-1">Join OrderLy to start ordering</p>
            </div>
          </div>
          <FormWrapper schema={registerSchema} defaultValues={{ name: "", email: "", password: "", phone: "" }} onSubmit={onSubmit} submitLabel="Sign Up" isLoading={loading}>
            {(form) => (
              <div className="space-y-5">
                <FormField label="Full Name" error={form.formState.errors.name?.message} required>
                  <Input placeholder="John Doe" {...form.register("name")} className="rounded-lg" />
                </FormField>
                <FormField label="Email" error={form.formState.errors.email?.message} required>
                  <Input type="email" placeholder="you@example.com" {...form.register("email")} className="rounded-lg" />
                </FormField>
                <FormField label="Password" error={form.formState.errors.password?.message} required>
                  <Input type="password" placeholder="••••••••" {...form.register("password")} className="rounded-lg" />
                </FormField>
                <FormField label="Phone (optional)" error={form.formState.errors.phone?.message}>
                  <Input placeholder="+234 800 000 0000" {...form.register("phone")} className="rounded-lg" />
                </FormField>
              </div>
            )}
          </FormWrapper>
          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account? <Link href="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
