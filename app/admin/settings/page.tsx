"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Store, Phone, Mail, MapPin, Image as ImageIcon, Truck, Clock, Navigation2 } from "lucide-react"

interface RestaurantSettings {
  id: string
  name: string
  slug: string
  description: string | null
  logo: string | null
  coverImage: string | null
  phone: string
  email: string
  address: string
  latitude: number | null
  longitude: number | null
  isOpen: boolean
  deliveryFee: number
  minOrder: number
  estimatedDeliveryMinutes: number
}

const emptySettings: RestaurantSettings = {
  id: "",
  name: "",
  slug: "default",
  description: "",
  logo: "",
  coverImage: "",
  phone: "",
  email: "",
  address: "",
  latitude: null,
  longitude: null,
  isOpen: true,
  deliveryFee: 0,
  minOrder: 0,
  estimatedDeliveryMinutes: 30,
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<RestaurantSettings>(emptySettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    fetchSettings()
  }, [])

  async function fetchSettings() {
    setLoading(true)
    const res = await fetch("/api/restaurant")
    if (res.ok) {
      const data = await res.json()
      setSettings({ ...emptySettings, ...data })
    }
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      const payload = {
        name: settings.name,
        slug: settings.slug,
        description: settings.description || "",
        phone: settings.phone,
        email: settings.email,
        address: settings.address,
        latitude: settings.latitude,
        longitude: settings.longitude,
        isOpen: settings.isOpen,
        deliveryFee: settings.deliveryFee,
        minOrder: settings.minOrder,
        estimatedDeliveryMinutes: settings.estimatedDeliveryMinutes,
        logo: settings.logo || "",
        coverImage: settings.coverImage || "",
      }

      const res = await fetch("/api/restaurant", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        const updated = await res.json()
        setSettings({ ...settings, ...updated })
        setMessage({ type: "success", text: "Settings saved successfully" })
      } else {
        const err = await res.json().catch(() => ({ error: "Failed to save settings" }))
        setMessage({ type: "error", text: err.error || "Failed to save settings" })
      }
    } catch {
      setMessage({ type: "error", text: "Failed to save settings" })
    } finally {
      setSaving(false)
    }
  }

  function updateField<K extends keyof RestaurantSettings>(field: K, value: RestaurantSettings[K]) {
    setSettings((prev) => ({ ...prev, [field]: value }))
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-2 text-lg">Loading restaurant configuration...</p>
        </div>
        <div className="space-y-6">
          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="h-10 w-full max-w-md rounded-lg bg-muted animate-pulse" />
                <div className="h-10 w-full max-w-md rounded-lg bg-muted animate-pulse" />
                <div className="h-10 w-full max-w-md rounded-lg bg-muted animate-pulse" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2 text-lg">Manage restaurant profile, operations, and delivery preferences.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {message && (
          <Badge variant={message.type === "success" ? "success" : "destructive"} className="rounded-lg px-4 py-2">
            {message.text}
          </Badge>
        )}

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <Store className="h-5 w-5 text-primary" />
              General Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">Restaurant Name</Label>
                <Input
                  id="name"
                  value={settings.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  required
                  className="rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug" className="text-sm font-medium">Slug</Label>
                <Input
                  id="slug"
                  value={settings.slug}
                  onChange={(e) => updateField("slug", e.target.value)}
                  required
                  className="rounded-lg"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">Description</Label>
              <Input
                id="description"
                value={settings.description || ""}
                onChange={(e) => updateField("description", e.target.value)}
                className="rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium">Phone</Label>
                <Input
                  id="phone"
                  value={settings.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  required
                  className="rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={settings.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  required
                  className="rounded-lg"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address" className="text-sm font-medium">Address</Label>
              <Input
                id="address"
                value={settings.address}
                onChange={(e) => updateField("address", e.target.value)}
                required
                className="rounded-lg"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-primary" />
              Images
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="logo" className="text-sm font-medium">Logo URL</Label>
              <Input
                id="logo"
                value={settings.logo || ""}
                onChange={(e) => updateField("logo", e.target.value)}
                placeholder="https://example.com/logo.png"
                className="rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="coverImage" className="text-sm font-medium">Cover Image URL</Label>
              <Input
                id="coverImage"
                value={settings.coverImage || ""}
                onChange={(e) => updateField("coverImage", e.target.value)}
                placeholder="https://example.com/cover.jpg"
                className="rounded-lg"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Operations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
              <input
                type="checkbox"
                id="isOpen"
                checked={settings.isOpen}
                onChange={(e) => updateField("isOpen", e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              <Label htmlFor="isOpen" className="text-sm font-medium cursor-pointer">Restaurant is open for orders</Label>
              <Badge variant={settings.isOpen ? "success" : "secondary"} className="rounded-md ml-auto">
                {settings.isOpen ? "Open" : "Closed"}
              </Badge>
            </div>
            <div className="space-y-2">
              <Label htmlFor="estimatedDeliveryMinutes" className="text-sm font-medium">Estimated Delivery Time (minutes)</Label>
              <Input
                id="estimatedDeliveryMinutes"
                type="number"
                value={settings.estimatedDeliveryMinutes}
                onChange={(e) => updateField("estimatedDeliveryMinutes", parseInt(e.target.value) || 0)}
                required
                className="rounded-lg"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" />
              Delivery Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="deliveryFee" className="text-sm font-medium">Delivery Fee (₦)</Label>
                <Input
                  id="deliveryFee"
                  type="number"
                  step="0.01"
                  value={settings.deliveryFee}
                  onChange={(e) => updateField("deliveryFee", parseFloat(e.target.value) || 0)}
                  required
                  className="rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minOrder" className="text-sm font-medium">Minimum Order (₦)</Label>
                <Input
                  id="minOrder"
                  type="number"
                  step="0.01"
                  value={settings.minOrder}
                  onChange={(e) => updateField("minOrder", parseFloat(e.target.value) || 0)}
                  required
                  className="rounded-lg"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <Navigation2 className="h-5 w-5 text-primary" />
              Location
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="latitude" className="text-sm font-medium">Latitude</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  value={settings.latitude ?? ""}
                  onChange={(e) => updateField("latitude", e.target.value ? parseFloat(e.target.value) : null)}
                  placeholder="e.g., 6.5244"
                  className="rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="longitude" className="text-sm font-medium">Longitude</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  value={settings.longitude ?? ""}
                  onChange={(e) => updateField("longitude", e.target.value ? parseFloat(e.target.value) : null)}
                  placeholder="e.g., 3.3792"
                  className="rounded-lg"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={saving} className="rounded-lg shadow-sm hover:shadow-md transition-shadow">
            {saving ? "Saving..." : "Save Settings"}
          </Button>
          <Button type="button" variant="outline" onClick={fetchSettings} className="rounded-lg">
            Reset
          </Button>
        </div>
      </form>
    </div>
  )
}
