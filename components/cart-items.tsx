"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Minus, Plus, Trash2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { createClient } from "@/lib/supabase/client"
import type { CartItem, Product } from "@/lib/types"

interface CartItemWithProduct extends CartItem {
  product: Product
}

interface CartItemsProps {
  items: CartItemWithProduct[]
}

export function CartItems({ items }: CartItemsProps) {
  const [selectedItems, setSelectedItems] = useState<string[]>(items.map((item) => item.id))
  const [loadingItems, setLoadingItems] = useState<string[]>([])
  const router = useRouter()

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price)
  }

  const handleSelectAll = (checked: boolean) => {
    setSelectedItems(checked ? items.map((item) => item.id) : [])
  }

  const handleSelectItem = (itemId: string, checked: boolean) => {
    setSelectedItems((prev) => (checked ? [...prev, itemId] : prev.filter((id) => id !== itemId)))
  }

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return

    setLoadingItems((prev) => [...prev, itemId])
    const supabase = createClient()

    try {
      await supabase.from("cart").update({ quantity: newQuantity }).eq("id", itemId)
      router.refresh()
    } catch (error) {
      console.error("Failed to update quantity:", error)
    } finally {
      setLoadingItems((prev) => prev.filter((id) => id !== itemId))
    }
  }

  const removeItem = async (itemId: string) => {
    setLoadingItems((prev) => [...prev, itemId])
    const supabase = createClient()

    try {
      await supabase.from("cart").delete().eq("id", itemId)
      router.refresh()
    } catch (error) {
      console.error("Failed to remove item:", error)
    } finally {
      setLoadingItems((prev) => prev.filter((id) => id !== itemId))
    }
  }

  return (
    <div className="space-y-4">
      {/* Select All */}
      <div className="flex items-center gap-3 p-4 bg-secondary/30 rounded-lg">
        <Checkbox checked={selectedItems.length === items.length} onCheckedChange={handleSelectAll} id="select-all" />
        <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
          Select All ({items.length} items)
        </label>
      </div>

      {/* Cart Items */}
      {items.map((item) => (
        <div key={item.id} className="flex gap-4 p-4 border border-border rounded-lg">
          <Checkbox
            checked={selectedItems.includes(item.id)}
            onCheckedChange={(checked) => handleSelectItem(item.id, checked as boolean)}
          />

          {/* Product Image */}
          <Link href={`/product/${item.product.id}`} className="flex-shrink-0">
            <div className="w-24 h-24 relative rounded-lg overflow-hidden bg-secondary">
              <Image
                src={
                  item.product.images?.[0] ||
                  `/placeholder.svg?height=100&width=100&query=${encodeURIComponent(item.product.name) || "/placeholder.svg"}`
                }
                alt={item.product.name}
                fill
                className="object-cover"
              />
            </div>
          </Link>

          {/* Product Info */}
          <div className="flex-1 min-w-0">
            <Link href={`/product/${item.product.id}`}>
              <h3 className="font-medium line-clamp-2 hover:text-primary/80">{item.product.name}</h3>
            </Link>
            {item.product.seller && <p className="text-xs text-muted-foreground mt-1">{item.product.seller.name}</p>}
            <p className="font-bold mt-2">{formatPrice(item.product.price)}</p>

            {/* Quantity Controls */}
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center border border-border rounded">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-none"
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  disabled={item.quantity <= 1 || loadingItems.includes(item.id)}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="w-10 text-center text-sm">
                  {loadingItems.includes(item.id) ? (
                    <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                  ) : (
                    item.quantity
                  )}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-none"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  disabled={item.quantity >= item.product.stock || loadingItems.includes(item.id)}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => removeItem(item.id)}
                disabled={loadingItems.includes(item.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Item Total */}
          <div className="text-right">
            <p className="font-bold">{formatPrice(item.product.price * item.quantity)}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
