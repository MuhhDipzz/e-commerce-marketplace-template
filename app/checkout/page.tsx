import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { CheckoutForm } from "@/components/checkout-form"
import { CheckoutSummary } from "@/components/checkout-summary"

export default async function CheckoutPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?redirect=/checkout")
  }

  // Fetch cart items
  const { data: cartItems } = await supabase
    .from("cart")
    .select("*, product:products(*, seller:users(*))")
    .eq("user_id", user.id)

  const validCartItems = cartItems?.filter((item) => item.product && item.product.stock >= item.quantity) || []

  if (validCartItems.length === 0) {
    redirect("/cart")
  }

  // Fetch saved addresses
  const { data: addresses } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <CheckoutForm addresses={addresses || []} userId={user.id} cartItems={validCartItems} />
        </div>
        <div>
          <CheckoutSummary items={validCartItems} />
        </div>
      </div>
    </div>
  )
}
