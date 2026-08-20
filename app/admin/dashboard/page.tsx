import { prisma } from "@/lib/db"
import { cookies } from "next/headers"
import { auth } from "@/lib/auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

async function getSession() {
  const cookieStore = await cookies()
  const session = await auth.api.getSession({
    headers: {
      cookie: cookieStore.toString(),
    },
  })
  return session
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
    },
    {
      title: "Pending Orders",
      value: pendingOrders.toString(),
      description: "Awaiting confirmation",
      badge: pendingOrders > 0 ? { variant: "warning" as const, text: "Action needed" } : undefined,
    },
    {
      title: "Total Revenue",
      value: `$${totalRevenue.toFixed(2)}`,
      description: "All time revenue",
    },
    {
      title: "Active Tables",
      value: activeTables.toString(),
      description: "Currently active",
    },
    {
      title: "Menu Items",
      value: totalMenuItems.toString(),
      description: `${availableMenuItems} available`,
    },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here is what is happening today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              {stat.badge && <Badge variant={stat.badge.variant}>{stat.badge.text}</Badge>}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
