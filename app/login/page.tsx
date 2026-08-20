"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { Input } from "@/components/ui/input"
import { FormField, FormWrapper } from "@/components/shared/form-wrapper"
import { z } from "zod"
import { useToast } from "@/components/ui/toast"

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

export default function LoginPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [loading, setLoading] = useState(false)

  const onSubmit = async (data: z.infer<typeof loginSchema>) => {
    setLoading(true)
    try {
      await authClient.signIn.email({
        email: data.email,
        password: data.password,
      })
      router.push("/")
      router.refresh()
    } catch {
      addToast({ title: "Login failed", description: "Invalid email or password", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full space-y-6 rounded-lg border bg-card p-8 shadow">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-muted-foreground">Sign in to your OrderLy account</p>
        </div>
        <FormWrapper schema={loginSchema} defaultValues={{ email: "", password: "" }} onSubmit={onSubmit} submitLabel="Sign In" isLoading={loading}>
          {(form) => (
            <>
              <FormField label="Email" error={form.formState.errors.email?.message} required>
                <Input type="email" placeholder="you@example.com" {...form.register("email")} />
              </FormField>
              <FormField label="Password" error={form.formState.errors.password?.message} required>
                <Input type="password" placeholder="••••••••" {...form.register("password")} />
              </FormField>
            </>
          )}
        </FormWrapper>
        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account? <Link href="/register" className="text-primary hover:underline">Sign up</Link>
        </p>
      </div>
  )
}
