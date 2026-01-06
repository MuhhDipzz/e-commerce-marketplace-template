"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Star, Minus, Plus, ShoppingCart, Zap, Store, MessageCircle, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { createClient } from "@/lib/supabase/client"
import type { Product, CartItem } from "@/lib/types"

interface ProductInfoProps {
  product: Product
  cartItem: CartItem | null
  isLoggedIn: boolean
}

export function ProductInfo({ product, cartItem, isLoggedIn }: ProductInfoProps) {
  const [quantity, setQuantity] = useState(cartItem?.quantity || 1)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price)
  }

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      router.push(`/auth/login?redirect=/product/${product.id}`)
      return
    }

    setIsLoading(true)
    const supabase = createClient()

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not logged in")

      if (cartItem) {
        // Update quantity
        await supabase.from("cart").update({ quantity }).eq("id", cartItem.id)
      } else {
        // Add to cart
        await supabase.from("cart").insert({
          user_id: user.id,
          product_id: product.id,
          quantity,
        })
      }

      router.refresh()
    } catch (error) {
      console.error("Failed to add to cart:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleBuyNow = async () => {
    await handleAddToCart()
    router.push("/checkout")
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {product.rating_count > 0 && (
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-foreground text-foreground" />
              <span className="font-medium text-foreground">{product.rating_avg?.toFixed(1)}</span>
              <span>({product.rating_count} reviews)</span>
            </div>
          )}
          {product.sold_count > 0 && <span>{product.sold_count} sold</span>}
        </div>
      </div>

      {/* Price */}
      <div className="bg-secondary/50 p-4 rounded-lg">
        <p className="text-3xl font-bold">{formatPrice(product.price)}</p>
      </div>

      {/* Description */}
      {product.description && (
        <div>
          <h3 className="font-semibold mb-2">Description</h3>
          <p className="text-muted-foreground whitespace-pre-wrap">{product.description}</p>
        </div>
      )}

      <Separator />

      {/* Quantity Selector */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium">Quantity:</span>
        <div className="flex items-center border border-border rounded-lg">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-none"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="w-12 text-center font-medium">{quantity}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-none"
            onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
            disabled={quantity >= product.stock}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <span className="text-sm text-muted-foreground">{product.stock} available</span>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1 bg-transparent"
          size="lg"
          onClick={handleAddToCart}
          disabled={isLoading || product.stock === 0}
        >
          <ShoppingCart className="h-5 w-5 mr-2" />
          {cartItem ? "Update Cart" : "Add to Cart"}
        </Button>
        <Button className="flex-1" size="lg" onClick={handleBuyNow} disabled={isLoading || product.stock === 0}>
          <Zap className="h-5 w-5 mr-2" />
          Buy Now
        </Button>
      </div>

      {product.stock === 0 && <p className="text-destructive text-sm font-medium">Out of stock</p>}

      <Separator />

      {/* Seller Info */}
      {product.seller && (
        <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <p className="font-medium">{product.seller.name || "Seller"}</p>
              <p className="text-xs text-muted-foreground">Verified Seller</p>
            </div>
          </div>
          <Button variant="outline" size="sm">
            <MessageCircle className="h-4 w-4 mr-2" />
            Chat
          </Button>
        </div>
      )}

      {/* Shipping Info */}
      <div className="flex items-center gap-3 p-4 bg-secondary/30 rounded-lg">
        <Truck className="h-5 w-5 text-muted-foreground" />
        <div>
          <p className="text-sm font-medium">Standard Shipping</p>
          <p className="text-xs text-muted-foreground">Estimated delivery: 3-5 business days</p>
        </div>
      </div>
    </div>
  )
}
