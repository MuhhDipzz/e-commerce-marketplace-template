import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Package } from "lucide-react"
import { Button } from "@/components/ui/button"

export default async function OrdersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?redirect=/account/orders")
  }

  // Fetch orders with items
  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  // Fetch order items for each order
  const ordersWithItems = await Promise.all(
    (orders || []).map(async (order) => {
      const { data: items } = await supabase.from("order_items").select("*").eq("order_id", order.id)
      return { ...order, items: items || [] }
    }),
  )

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-primary/10 text-primary"
      case "processing":
        return "bg-chart-4/10 text-chart-4"
      case "shipped":
        return "bg-chart-2/10 text-chart-2"
      case "delivered":
        return "bg-chart-2/10 text-chart-2"
      case "cancelled":
        return "bg-destructive/10 text-destructive"
      default:
        return "bg-secondary text-muted-foreground"
    }
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">Order History</h2>

      {ordersWithItems.length > 0 ? (
        <div className="space-y-4">
          {ordersWithItems.map((order) => (
            <div key={order.id} className="border border-border rounded-xl overflow-hidden">
              {/* Order Header */}
              <div className="bg-secondary/30 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">#{order.id.slice(0, 8)}</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full capitalize ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>

              {/* Order Items */}
              <div className="p-4 space-y-4">
                {order.items.slice(0, 3).map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-16 h-16 relative rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                      <Image
                        src={
                          item.product_image ||
                          `/placeholder.svg?height=64&width=64&query=${encodeURIComponent(item.product_name) || "/placeholder.svg"}`
                        }
                        alt={item.product_name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/product/${item.product_id}`} className="font-medium hover:text-primary/80">
                        {item.product_name}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {formatPrice(item.price)} x {item.quantity}
                      </p>
                    </div>
                  </div>
                ))}

                {order.items.length > 3 && (
                  <p className="text-sm text-muted-foreground">+{order.items.length - 3} more items</p>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <span className="text-sm text-muted-foreground">
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                  </span>
                  <div className="text-right">
                    <span className="text-sm text-muted-foreground">Total: </span>
                    <span className="font-bold">{formatPrice(order.total_price)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold mb-2">No orders yet</h3>
          <p className="text-muted-foreground mb-4">Start shopping to see your orders here</p>
          <Button asChild>
            <Link href="/">Start Shopping</Link>
          </Button>
        </div>
      )}
    </div>
  )
}
