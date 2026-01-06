"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CreditCard, MapPin, Plus, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { createClient } from "@/lib/supabase/client"
import type { Address, CartItem, Product } from "@/lib/types"

interface CartItemWithProduct extends CartItem {
  product: Product
}

interface CheckoutFormProps {
  addresses: Address[]
  userId: string
  cartItems: CartItemWithProduct[]
}

export function CheckoutForm({ addresses, userId, cartItems }: CheckoutFormProps) {
  const [selectedAddressId, setSelectedAddressId] = useState(addresses.find((a) => a.is_default)?.id || "")
  const [showNewAddress, setShowNewAddress] = useState(addresses.length === 0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  // New address form state
  const [newAddress, setNewAddress] = useState({
    label: "",
    recipient_name: "",
    phone: "",
    address_line: "",
    city: "",
    postal_code: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      let shippingAddress: Address | null = null

      // If new address, save it first
      if (showNewAddress) {
        if (!newAddress.recipient_name || !newAddress.phone || !newAddress.address_line || !newAddress.city) {
          throw new Error("Please fill in all required address fields")
        }

        const { data: savedAddress, error: addressError } = await supabase
          .from("addresses")
          .insert({
            user_id: userId,
            ...newAddress,
            is_default: addresses.length === 0,
          })
          .select()
          .single()

        if (addressError) throw addressError
        shippingAddress = savedAddress
      } else {
        shippingAddress = addresses.find((a) => a.id === selectedAddressId) || null
        if (!shippingAddress) {
          throw new Error("Please select a shipping address")
        }
      }

      // Calculate total
      const totalPrice = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

      // Create order
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: userId,
          total_price: totalPrice,
          status: "pending",
          shipping_address: `${shippingAddress.address_line}, ${shippingAddress.city} ${shippingAddress.postal_code || ""}`,
          shipping_name: shippingAddress.recipient_name,
          shipping_phone: shippingAddress.phone,
        })
        .select()
        .single()

      if (orderError) throw orderError

      // Create order items
      const orderItems = cartItems.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        seller_id: item.product.seller_id,
        product_name: item.product.name,
        product_image: item.product.images?.[0] || null,
        quantity: item.quantity,
        price: item.product.price,
      }))

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems)
      if (itemsError) throw itemsError

      // Update stock for each product
      for (const item of cartItems) {
        await supabase.rpc("decrement_product_stock", {
          p_product_id: item.product.id,
          p_quantity: item.quantity,
        })
      }

      // Clear cart
      await supabase.from("cart").delete().eq("user_id", userId)

      // Update order status to paid (simulating payment)
      await supabase.from("orders").update({ status: "paid" }).eq("id", order.id)

      // Redirect to success page
      router.push(`/checkout/success?order=${order.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Shipping Address */}
      <div className="border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="h-5 w-5" />
          <h2 className="font-bold text-lg">Shipping Address</h2>
        </div>

        {addresses.length > 0 && !showNewAddress ? (
          <div className="space-y-4">
            <RadioGroup value={selectedAddressId} onValueChange={setSelectedAddressId}>
              {addresses.map((address) => (
                <div key={address.id} className="flex items-start gap-3 p-4 border border-border rounded-lg">
                  <RadioGroupItem value={address.id} id={address.id} className="mt-1" />
                  <label htmlFor={address.id} className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{address.label}</span>
                      {address.is_default && <span className="text-xs bg-secondary px-2 py-0.5 rounded">Default</span>}
                    </div>
                    <p className="text-sm mt-1">{address.recipient_name}</p>
                    <p className="text-sm text-muted-foreground">{address.phone}</p>
                    <p className="text-sm text-muted-foreground">
                      {address.address_line}, {address.city} {address.postal_code}
                    </p>
                  </label>
                </div>
              ))}
            </RadioGroup>

            <Button type="button" variant="outline" onClick={() => setShowNewAddress(true)} className="bg-transparent">
              <Plus className="h-4 w-4 mr-2" />
              Add New Address
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="label">Address Label</Label>
                <Input
                  id="label"
                  placeholder="Home, Office, etc."
                  value={newAddress.label}
                  onChange={(e) => setNewAddress((prev) => ({ ...prev, label: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="recipient_name">Recipient Name *</Label>
                <Input
                  id="recipient_name"
                  required
                  value={newAddress.recipient_name}
                  onChange={(e) => setNewAddress((prev) => ({ ...prev, recipient_name: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                required
                value={newAddress.phone}
                onChange={(e) => setNewAddress((prev) => ({ ...prev, phone: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address_line">Address *</Label>
              <Input
                id="address_line"
                required
                value={newAddress.address_line}
                onChange={(e) => setNewAddress((prev) => ({ ...prev, address_line: e.target.value }))}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  required
                  value={newAddress.city}
                  onChange={(e) => setNewAddress((prev) => ({ ...prev, city: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postal_code">Postal Code</Label>
                <Input
                  id="postal_code"
                  value={newAddress.postal_code}
                  onChange={(e) => setNewAddress((prev) => ({ ...prev, postal_code: e.target.value }))}
                />
              </div>
            </div>

            {addresses.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowNewAddress(false)}
                className="text-muted-foreground"
              >
                Cancel
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Payment Method */}
      <div className="border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="h-5 w-5" />
          <h2 className="font-bold text-lg">Payment Method</h2>
        </div>

        <div className="p-4 border border-border rounded-lg bg-secondary/30">
          <p className="font-medium">Cash on Delivery</p>
          <p className="text-sm text-muted-foreground">Pay when you receive your order</p>
        </div>
      </div>

      {error && <p className="text-destructive text-sm bg-destructive/10 p-3 rounded-lg">{error}</p>}

      <Separator />

      <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          "Place Order"
        )}
      </Button>
    </form>
  )
}
