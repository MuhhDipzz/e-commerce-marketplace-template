"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Package, ShoppingBag, Plus, ArrowLeft } from "lucide-react"

export function SellerSidebar() {
  const pathname = usePathname()

  const links = [
    { href: "/seller", label: "Dashboard", icon: LayoutDashboard },
    { href: "/seller/products", label: "My Products", icon: Package },
    { href: "/seller/products/new", label: "Add Product", icon: Plus },
    { href: "/seller/orders", label: "Orders", icon: ShoppingBag },
  ]

  return (
    <nav className="space-y-1">
      {links.map((link) => {
        const Icon = link.icon
        const isActive = pathname === link.href

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive ? "bg-secondary font-medium" : "hover:bg-secondary/50"
            }`}
          >
            <Icon className="h-5 w-5" />
            {link.label}
          </Link>
        )
      })}

      <div className="pt-4 border-t border-border mt-4">
        <Link
          href="/account"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-secondary/50"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Account
        </Link>
      </div>
    </nav>
  )
}
