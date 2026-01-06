import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingBag, DollarSign, TrendingUp } from "lucide-react"

export default async function SellerDashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?redirect=/seller")
  }

  // Get product count
  const { count: productCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("seller_id", user.id)

  // Get order items for this seller
  const { data: orderItems } = await supabase.from("order_items").select("*").eq("seller_id", user.id)

  // Calculate stats
  const totalOrders = new Set(orderItems?.map((item) => item.order_id)).size
  const totalRevenue = orderItems?.reduce((sum, item) => sum + item.price * item.quantity, 0) || 0
  const totalSold = orderItems?.reduce((sum, item) => sum + item.quantity, 0) || 0

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price)
  }

  const stats = [
    {
      title: "Total Products",
      value: productCount || 0,
      icon: Package,
    },
    {
      title: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
    },
    {
      title: "Total Revenue",
      value: formatPrice(totalRevenue),
      icon: DollarSign,
    },
    {
      title: "Items Sold",
      value: totalSold,
      icon: TrendingUp,
    },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Dashboard Overview</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent Orders */}
      <div className="border border-border rounded-xl p-6">
        <h3 className="font-bold mb-4">Recent Orders</h3>
        {orderItems && orderItems.length > 0 ? (
          <div className="space-y-4">
            {orderItems.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-2 border-b border-border last:border-0"
              >
                <div>
                  <p className="font-medium">{item.product_name}</p>
                  <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">No orders yet</p>
        )}
      </div>
    </div>
  )
}
