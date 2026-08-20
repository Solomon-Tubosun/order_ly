import Link from "next/link"

async function getRestaurant() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  const res = await fetch(`${baseUrl}/api/restaurant`, { cache: "no-store" })
  if (!res.ok) return null
  return res.json()
}

export default async function HomePage() {
  const restaurant = await getRestaurant()

  return (
    <div className="flex flex-col flex-1">
      {/* Hero */}
      <section className="relative bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-20 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              {restaurant?.name || "OrderLy"}
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-xl">
              {restaurant?.description ||
                "Experience seamless dining with OrderLy. Browse our menu, place your order, and enjoy delicious meals — whether you&apos;re dining in or having it delivered."}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/menu"
                className="inline-flex items-center justify-center rounded-full bg-background px-8 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Browse Menu
              </Link>
              {restaurant?.isOpen ? (
                <span className="inline-flex items-center justify-center rounded-full border border-white/30 px-8 py-3 text-sm font-medium">
                  <span className="mr-2 h-2 w-2 rounded-full bg-green-400" />
                  Open Now
                </span>
              ) : (
                <span className="inline-flex items-center justify-center rounded-full border border-white/30 px-8 py-3 text-sm font-medium opacity-80">
                  <span className="mr-2 h-2 w-2 rounded-full bg-red-400" />
                  Closed
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Dine-In</h3>
              <p className="text-muted-foreground">
                Scan the QR code at your table and order directly from your phone. No waiting for the waiter.
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <span className="text-2xl font-bold text-primary">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Delivery</h3>
              <p className="text-muted-foreground">
                Browse the full menu, place your order, and we&apos;ll deliver it to your doorstep.
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <span className="text-2xl font-bold text-primary">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Track Orders</h3>
              <p className="text-muted-foreground">
                Stay updated with real-time order tracking from kitchen to table or door.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Ready to order?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            {restaurant?.isOpen
              ? "We&apos;re open now! Sign in to start ordering."
              : "We&apos;re currently closed. Sign in to place an order for later."}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-full border border-border px-8 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} OrderLy. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
