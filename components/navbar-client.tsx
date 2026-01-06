"use client"

import Link from "next/link"
import { ShoppingCart, UserIcon, Menu, Store, LogOut, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import type { User } from "@/lib/types"

interface NavbarClientProps {
  user: User | null
  cartCount: number
}

export function NavbarClient({ user, cartCount }: NavbarClientProps) {
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <>
      {/* Cart */}
      <Button variant="ghost" size="icon" asChild className="relative">
        <Link href="/cart">
          <ShoppingCart className="h-5 w-5" />
          {cartCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
          <span className="sr-only">Cart</span>
        </Link>
      </Button>

      {/* User Menu */}
      {user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <UserIcon className="h-5 w-5" />
              <span className="sr-only">Account</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{user.name || "User"}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/account" className="cursor-pointer">
                <UserIcon className="mr-2 h-4 w-4" />
                My Account
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/account/orders" className="cursor-pointer">
                <Package className="mr-2 h-4 w-4" />
                My Orders
              </Link>
            </DropdownMenuItem>
            {(user.role === "seller" || user.role === "admin") && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/seller" className="cursor-pointer">
                    <Store className="mr-2 h-4 w-4" />
                    Seller Dashboard
                  </Link>
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button asChild size="sm">
          <Link href="/auth/login">Sign In</Link>
        </Button>
      )}

      {/* Mobile Menu */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-72">
          <nav className="flex flex-col gap-4 mt-8">
            <Link href="/" className="text-lg font-medium hover:text-primary">
              Home
            </Link>
            <Link href="/categories" className="text-lg font-medium hover:text-primary">
              Categories
            </Link>
            {user && (
              <>
                <Link href="/account" className="text-lg font-medium hover:text-primary">
                  My Account
                </Link>
                <Link href="/account/orders" className="text-lg font-medium hover:text-primary">
                  My Orders
                </Link>
                {(user.role === "seller" || user.role === "admin") && (
                  <Link href="/seller" className="text-lg font-medium hover:text-primary">
                    Seller Dashboard
                  </Link>
                )}
              </>
            )}
          </nav>
        </SheetContent>
      </Sheet>
    </>
  )
}
