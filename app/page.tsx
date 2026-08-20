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
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-600 via-amber-500 to-yellow-500 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent" />
        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <div className="max-w-3xl animate-slide-up">
            <h1 className="text-4xl md:text-7xl font-bold tracking-tight mb-6 text-balance">
              {restaurant?.name || "OrderLy"}
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-8 max-w-xl text-balance">
              {restaurant?.description ||
                "Experience seamless dining with OrderLy. Browse our menu, place your order, and enjoy delicious meals — whether you're dining in or having it delivered."}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/customer/menu"
                className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-orange-700 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
              >
                Browse Menu
              </Link>
              {restaurant?.isOpen ? (
                <span className="inline-flex items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur-sm px-8 py-3.5 text-sm font-medium">
                  <span className="mr-2 h-2.5 w-2.5 rounded-full bg-green-400 animate-pulse" />
                  Open Now
                </span>
              ) : (
                <span className="inline-flex items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur-sm px-8 py-3.5 text-sm font-medium opacity-80">
                  <span className="mr-2 h-2.5 w-2.5 rounded-full bg-red-400" />
                  Closed
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* Features */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-4 tracking-tight">
            How It Works
          </h2>
          <p className="text-muted-foreground text-center mb-16 max-w-xl mx-auto text-lg">
            Three simple steps to a great dining experience
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="group text-center p-8 rounded-2xl bg-card border border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-orange-700 group-hover:bg-orange-600 group-hover:text-white transition-colors duration-300">
                <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Dine-In</h3>
              <p className="text-muted-foreground leading-relaxed">
                Scan the QR code at your table and order directly from your phone. No waiting for the waiter.
              </p>
            </div>
            <div className="group text-center p-8 rounded-2xl bg-card border border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-orange-700 group-hover:bg-orange-600 group-hover:text-white transition-colors duration-300">
                <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Delivery</h3>
              <p className="text-muted-foreground leading-relaxed">
                Browse the full menu, place your order, and we&apos;ll deliver it to your doorstep.
              </p>
            </div>
            <div className="group text-center p-8 rounded-2xl bg-card border border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-orange-700 group-hover:bg-orange-600 group-hover:text-white transition-colors duration-300">
                <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m0 0l6 3m-6-3V7" /></svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Track Orders</h3>
              <p className="text-muted-foreground leading-relaxed">
                Stay updated with real-time order tracking from kitchen to table or door.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-orange-50 to-amber-50 border-y border-orange-100">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
            Ready to order?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto text-lg">
            {restaurant?.isOpen
              ? "We're open now! Sign in to start ordering."
              : "We're currently closed. Sign in to place an order for later."}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-full border-2 border-primary px-8 py-3.5 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t py-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 font-bold text-xl text-primary">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              OrderLy
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} OrderLy. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
