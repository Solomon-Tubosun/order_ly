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
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-xl">
          <div className="flex flex-col items-center space-y-4 mb-8">
            <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 shadow-lg">
              <UtensilsCrossed className="h-8 w-8 text-white" />
            </div>
            <div className="text-center">
              <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
              <p className="text-muted-foreground mt-1">Sign in to your OrderLy account</p>
            </div>
          </div>
          <FormWrapper schema={loginSchema} defaultValues={{ email: "", password: "" }} onSubmit={onSubmit} submitLabel="Sign In" isLoading={loading}>
            {(form) => (
              <div className="space-y-5">
                <FormField label="Email" error={form.formState.errors.email?.message} required>
                  <Input type="email" placeholder="you@example.com" {...form.register("email")} className="rounded-lg" />
                </FormField>
                <FormField label="Password" error={form.formState.errors.password?.message} required>
                  <Input type="password" placeholder="••••••••" {...form.register("password")} className="rounded-lg" />
                </FormField>
              </div>
            )}
          </FormWrapper>
          <p className="text-center text-sm text-muted-foreground mt-6">
            Don&apos;t have an account? <Link href="/register" className="text-primary font-medium hover:underline">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
