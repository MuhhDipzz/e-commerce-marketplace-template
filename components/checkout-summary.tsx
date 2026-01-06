import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import type { CartItem, Product } from "@/lib/types"

interface CartItemWithProduct extends CartItem {
  product: Product
}

interface CheckoutSummaryProps {
  items: CartItemWithProduct[]
}

export function CheckoutSummary({ items }: CheckoutSummaryProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price)
  }

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const shipping = subtotal > 50 ? 0 : 5.99
  const total = subtotal + shipping

  return (
    <div className="border border-border rounded-xl p-6 sticky top-24">
      <h2 className="font-bold text-lg mb-4">Order Summary</h2>

      {/* Items */}
      <div className="space-y-4 mb-4">
        {items.map((item) => (
          <div key={item.id} className="flex gap-3">
            <div className="w-16 h-16 relative rounded-lg overflow-hidden bg-secondary flex-shrink-0">
              <Image
                src={
                  item.product.images?.[0] ||
                  `/placeholder.svg?height=64&width=64&query=${encodeURIComponent(item.product.name) || "/placeholder.svg"}`
                }
                alt={item.product.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium line-clamp-2">{item.product.name}</p>
              <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
            </div>
            <p className="text-sm font-medium">{formatPrice(item.product.price * item.quantity)}</p>
          </div>
        ))}
      </div>

      <Separator className="my-4" />

      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Shipping</span>
          <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
        </div>
      </div>

      <Separator className="my-4" />

      <div className="flex justify-between font-bold text-lg">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
    </div>
  )
}
