import Link from "next/link"
import { Search, Store } from "lucide-react"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/server"
import { NavbarClient } from "./navbar-client"

export async function Navbar() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let userData = null
  let cartCount = 0

  if (user) {
    const { data } = await supabase.from("users").select("*").eq("id", user.id).single()
    userData = data

    const { count } = await supabase.from("cart").select("*", { count: "exact", head: true }).eq("user_id", user.id)
    cartCount = count || 0
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <Store className="h-6 w-6" />
            <span className="hidden sm:inline">MarketHub</span>
          </Link>

          {/* Search Bar */}
          <form action="/search" className="flex-1 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                name="q"
                placeholder="Search products..."
                className="w-full pl-10 bg-secondary border-0 focus-visible:ring-1"
              />
            </div>
          </form>

          {/* Navigation */}
          <nav className="flex items-center gap-2">
            <NavbarClient user={userData} cartCount={cartCount} />
          </nav>
        </div>
      </div>
    </header>
  )
}
