import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Image from "next/image"
import { Package } from "lucide-react"
import { SellerOrderActions } from "@/components/seller-order-actions"

export default async function SellerOrdersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?redirect=/seller/orders")
  }

  // Get all order items for this seller with order info
  const { data: orderItems } = await supabase
    .from("order_items")
    .select("*, order:orders(*)")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false })

  // Group by order
  const orderGroups = orderItems?.reduce(
    (groups, item) => {
      const orderId = item.order_id
      if (!groups[orderId]) {
        groups[orderId] = {
          order: item.order,
          items: [],
        }
      }
      groups[orderId].items.push(item)
      return groups
    },
    {} as Record<string, { order: unknown; items: typeof orderItems }>,
  )

  const orders = Object.values(orderGroups || {})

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
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Orders</h2>

      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map(({ order, items }) => {
            const typedOrder = order as {
              id: string
              status: string
              shipping_name: string
              shipping_phone: string
              shipping_address: string
              created_at: string
            }
            const orderTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

            return (
              <div key={typedOrder.id} className="border border-border rounded-xl overflow-hidden">
                {/* Order Header */}
                <div className="bg-secondary/30 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-mono text-xs text-muted-foreground">#{typedOrder.id.slice(0, 8)}</span>
                    <span className="text-muted-foreground">
                      {new Date(typedOrder.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full capitalize ${getStatusColor(typedOrder.status)}`}>
                      {typedOrder.status}
                    </span>
                    <SellerOrderActions orderId={typedOrder.id} currentStatus={typedOrder.status} />
                  </div>
                </div>

                {/* Shipping Info */}
                <div className="px-4 py-3 border-b border-border bg-secondary/10">
                  <p className="text-sm font-medium">{typedOrder.shipping_name}</p>
                  <p className="text-xs text-muted-foreground">{typedOrder.shipping_phone}</p>
                  <p className="text-xs text-muted-foreground">{typedOrder.shipping_address}</p>
                </div>

                {/* Order Items */}
                <div className="p-4 space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="w-12 h-12 relative rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                        <Image
                          src={
                            item.product_image ||
                            `/placeholder.svg?height=48&width=48&query=${encodeURIComponent(item.product_name) || "/placeholder.svg"}`
                          }
                          alt={item.product_name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{item.product_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatPrice(item.price)} x {item.quantity}
                        </p>
                      </div>
                      <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  ))}

                  <div className="flex justify-end pt-3 border-t border-border">
                    <div className="text-right">
                      <span className="text-sm text-muted-foreground">Order Total: </span>
                      <span className="font-bold">{formatPrice(orderTotal)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold mb-2">No orders yet</h3>
          <p className="text-muted-foreground">Orders for your products will appear here</p>
        </div>
      )}
    </div>
  )
}
