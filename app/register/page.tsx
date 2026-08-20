"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { Input } from "@/components/ui/input"
import { FormField, FormWrapper } from "@/components/shared/form-wrapper"
import { z } from "zod"
import { useToast } from "@/components/ui/toast"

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
    <div className="w-full space-y-6 rounded-lg border bg-card p-8 shadow">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold">Create an account</h1>
          <p className="text-muted-foreground">Join OrderLy to start ordering</p>
        </div>
        <FormWrapper schema={registerSchema} defaultValues={{ name: "", email: "", password: "", phone: "" }} onSubmit={onSubmit} submitLabel="Sign Up" isLoading={loading}>
          {(form) => (
            <>
              <FormField label="Full Name" error={form.formState.errors.name?.message} required>
                <Input placeholder="John Doe" {...form.register("name")} />
              </FormField>
              <FormField label="Email" error={form.formState.errors.email?.message} required>
                <Input type="email" placeholder="you@example.com" {...form.register("email")} />
              </FormField>
              <FormField label="Password" error={form.formState.errors.password?.message} required>
                <Input type="password" placeholder="••••••••" {...form.register("password")} />
              </FormField>
              <FormField label="Phone (optional)" error={form.formState.errors.phone?.message}>
                <Input placeholder="+234 800 000 0000" {...form.register("phone")} />
              </FormField>
            </>
          )}
        </FormWrapper>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account? <Link href="/login" className="text-primary hover:underline">Sign in</Link>
        </p>
      </div>
  )
}
