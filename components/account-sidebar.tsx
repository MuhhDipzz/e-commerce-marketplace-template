"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { UserIcon, Package, MapPin, Store, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@/lib/types"

interface AccountSidebarProps {
  user: User | null
}

export function AccountSidebar({ user }: AccountSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  const links = [
    { href: "/account", label: "Profile", icon: UserIcon },
    { href: "/account/orders", label: "My Orders", icon: Package },
    { href: "/account/addresses", label: "Addresses", icon: MapPin },
  ]

  if (user?.role === "seller" || user?.role === "admin") {
    links.push({ href: "/seller", label: "Seller Dashboard", icon: Store })
  }

  return (
    <div className="space-y-4">
      {/* User Info */}
      <div className="p-4 border border-border rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center font-bold text-lg">
            {user?.name?.charAt(0) || "U"}
          </div>
          <div>
            <p className="font-medium">{user?.name || "User"}</p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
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

        <Button
          variant="ghost"
          className="w-full justify-start gap-3 px-4 py-3 h-auto font-normal text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleSignOut}
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </Button>
      </nav>
    </div>
  )
}
