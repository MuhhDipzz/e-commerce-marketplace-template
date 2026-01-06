"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { CartItem, Product } from "@/lib/types"

interface CartItemWithProduct extends CartItem {
  product: Product
}

interface CartSummaryProps {
  items: CartItemWithProduct[]
}

export function CartSummary({ items }: CartSummaryProps) {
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

      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal ({items.length} items)</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Shipping</span>
          <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
        </div>
        {shipping > 0 && <p className="text-xs text-muted-foreground">Free shipping on orders over $50</p>}
      </div>

      <Separator className="my-4" />

      <div className="flex justify-between font-bold text-lg mb-6">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>

      <Button asChild className="w-full" size="lg">
        <Link href="/checkout">Proceed to Checkout</Link>
      </Button>
    </div>
  )
}
