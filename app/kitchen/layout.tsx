import { KitchenHeader } from "@/components/layout/header"

export default function KitchenLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <KitchenHeader />
      {children}
    </div>
  )
}
