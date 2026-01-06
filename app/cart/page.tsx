import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { CartItems } from "@/components/cart-items"
import { CartSummary } from "@/components/cart-summary"
import { ShoppingCart } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function CartPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?redirect=/cart")
  }

  // Fetch cart items with product details
  const { data: cartItems } = await supabase
    .from("cart")
    .select("*, product:products(*, seller:users(*))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const validCartItems = cartItems?.filter((item) => item.product) || []

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>

      {validCartItems.length > 0 ? (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <CartItems items={validCartItems} />
          </div>
          <div>
            <CartSummary items={validCartItems} />
          </div>
        </div>
      ) : (
        <div className="text-center py-16">
          <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Looks like you haven&apos;t added anything to your cart yet.</p>
          <Button asChild>
            <Link href="/">Start Shopping</Link>
          </Button>
        </div>
      )}
    </div>
  )
}
