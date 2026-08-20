import { prisma } from "@/lib/db"
import { cookies } from "next/headers"
import { auth } from "@/lib/auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Receipt, Clock, DollarSign, Users, UtensilsCrossed } from "lucide-react"

async function getSession() {
  const cookieStore = await cookies()
  const session = await auth.api.getSession({
    headers: {
      cookie: cookieStore.toString(),
    },
  })
  return session
}

const iconMap: Record<string, React.ElementType> = {
  TotalOrders: Receipt,
  PendingOrders: Clock,
  TotalRevenue: DollarSign,
  ActiveTables: Users,
  MenuItems: UtensilsCrossed,
}

const gradientMap: Record<string, string> = {
  TotalOrders: "from-orange-500 to-amber-500",
  PendingOrders: "from-yellow-500 to-orange-500",
  TotalRevenue: "from-emerald-500 to-teal-500",
  ActiveTables: "from-blue-500 to-cyan-500",
  MenuItems: "from-purple-500 to-pink-500",
}

export default async function DashboardPage() {
  const session = await getSession()

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Please log in to access the admin panel.</p>
      </div>
    )
  }

  const [totalOrders, pendingOrders, ordersResult, activeTables, totalMenuItems, availableMenuItems] = await Promise.all([
    prisma.order.count({ where: { restaurantId: "default" } }),
    prisma.order.count({ where: { restaurantId: "default", status: "PENDING" } }),
    prisma.order.aggregate({
      where: { restaurantId: "default" },
      _sum: { total: true },
    }),
    prisma.table.count({ where: { restaurantId: "default", isActive: true } }),
    prisma.menuItem.count({ where: { restaurantId: "default" } }),
    prisma.menuItem.count({ where: { restaurantId: "default", isAvailable: true } }),
  ])

  const totalRevenue = ordersResult._sum.total ? Number(ordersResult._sum.total.toString()) : 0

  const stats = [
    {
      title: "Total Orders",
      value: totalOrders.toString(),
      description: "All time orders",
      key: "TotalOrders",
    },
    {
      title: "Pending Orders",
      value: pendingOrders.toString(),
      description: "Awaiting confirmation",
      key: "PendingOrders",
      badge: pendingOrders > 0 ? { variant: "warning" as const, text: "Action needed" } : undefined,
    },
    {
      title: "Total Revenue",
      value: `$${totalRevenue.toFixed(2)}`,
      description: "All time revenue",
      key: "TotalRevenue",
    },
    {
      title: "Active Tables",
      value: activeTables.toString(),
      description: "Currently active",
      key: "ActiveTables",
    },
    {
      title: "Menu Items",
      value: totalMenuItems.toString(),
      description: `${availableMenuItems} available`,
      key: "MenuItems",
    },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2 text-lg">Welcome back! Here is what is happening today.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = iconMap[stat.key] || Receipt
          const gradient = gradientMap[stat.key] || "from-gray-500 to-gray-600"
          return (
            <Card
              key={stat.title}
              className="group relative overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-10 group-hover:opacity-20 transition-opacity duration-300`} />
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Icon className="h-16 w-16 text-primary" />
              </div>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{stat.title}</CardTitle>
                <div className={`p-2 rounded-lg bg-gradient-to-br ${gradient} shadow-lg`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent className="relative">
                <div className="text-3xl font-bold tracking-tight">{stat.value}</div>
                <p className="text-sm text-muted-foreground mt-1">{stat.description}</p>
                {stat.badge && <Badge variant={stat.badge.variant} className="mt-3">{stat.badge.text}</Badge>}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
