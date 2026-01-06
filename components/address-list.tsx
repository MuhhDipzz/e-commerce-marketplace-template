"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2, Edit2, MapPin, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { createClient } from "@/lib/supabase/client"
import type { Address } from "@/lib/types"

interface AddressListProps {
  addresses: Address[]
  userId: string
}

export function AddressList({ addresses, userId }: AddressListProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const router = useRouter()

  const [formData, setFormData] = useState({
    label: "",
    recipient_name: "",
    phone: "",
    address_line: "",
    city: "",
    postal_code: "",
  })

  const resetForm = () => {
    setFormData({
      label: "",
      recipient_name: "",
      phone: "",
      address_line: "",
      city: "",
      postal_code: "",
    })
    setEditingAddress(null)
  }

  const handleEdit = (address: Address) => {
    setEditingAddress(address)
    setFormData({
      label: address.label,
      recipient_name: address.recipient_name,
      phone: address.phone,
      address_line: address.address_line,
      city: address.city,
      postal_code: address.postal_code || "",
    })
    setIsOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const supabase = createClient()

    try {
      if (editingAddress) {
        await supabase.from("addresses").update(formData).eq("id", editingAddress.id)
      } else {
        await supabase.from("addresses").insert({
          user_id: userId,
          ...formData,
          is_default: addresses.length === 0,
        })
      }

      resetForm()
      setIsOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Failed to save address:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (addressId: string) => {
    setDeletingId(addressId)
    const supabase = createClient()

    try {
      await supabase.from("addresses").delete().eq("id", addressId)
      router.refresh()
    } catch (error) {
      console.error("Failed to delete address:", error)
    } finally {
      setDeletingId(null)
    }
  }

  const handleSetDefault = async (addressId: string) => {
    const supabase = createClient()

    try {
      // Remove default from all addresses
      await supabase.from("addresses").update({ is_default: false }).eq("user_id", userId)
      // Set new default
      await supabase.from("addresses").update({ is_default: true }).eq("id", addressId)
      router.refresh()
    } catch (error) {
      console.error("Failed to set default:", error)
    }
  }

  return (
    <div className="space-y-4">
      {/* Add Address Button */}
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open)
          if (!open) resetForm()
        }}
      >
        <DialogTrigger asChild>
          <Button variant="outline" className="bg-transparent">
            <Plus className="h-4 w-4 mr-2" />
            Add New Address
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingAddress ? "Edit Address" : "Add New Address"}</DialogTitle>
            <DialogDescription>Fill in the details for your shipping address</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="label">Label</Label>
                <Input
                  id="label"
                  placeholder="Home, Office..."
                  value={formData.label}
                  onChange={(e) => setFormData((prev) => ({ ...prev, label: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="recipient_name">Recipient Name *</Label>
                <Input
                  id="recipient_name"
                  required
                  value={formData.recipient_name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, recipient_name: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input
                id="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address_line">Address *</Label>
              <Input
                id="address_line"
                required
                value={formData.address_line}
                onChange={(e) => setFormData((prev) => ({ ...prev, address_line: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postal_code">Postal Code</Label>
                <Input
                  id="postal_code"
                  value={formData.postal_code}
                  onChange={(e) => setFormData((prev) => ({ ...prev, postal_code: e.target.value }))}
                />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : editingAddress ? (
                "Update Address"
              ) : (
                "Add Address"
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Address List */}
      {addresses.length > 0 ? (
        <div className="grid gap-4">
          {addresses.map((address) => (
            <div
              key={address.id}
              className={`p-4 border rounded-xl ${address.is_default ? "border-foreground" : "border-border"}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 mt-0.5 text-muted-foreground" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{address.label || "Address"}</span>
                      {address.is_default && <span className="text-xs bg-secondary px-2 py-0.5 rounded">Default</span>}
                    </div>
                    <p className="text-sm mt-1">{address.recipient_name}</p>
                    <p className="text-sm text-muted-foreground">{address.phone}</p>
                    <p className="text-sm text-muted-foreground">
                      {address.address_line}, {address.city} {address.postal_code}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(address)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDelete(address.id)}
                    disabled={deletingId === address.id}
                  >
                    {deletingId === address.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {!address.is_default && (
                <Button
                  variant="link"
                  size="sm"
                  className="mt-2 h-auto p-0 text-muted-foreground"
                  onClick={() => handleSetDefault(address.id)}
                >
                  Set as default
                </Button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border border-dashed border-border rounded-xl">
          <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold mb-2">No saved addresses</h3>
          <p className="text-muted-foreground">Add an address for faster checkout</p>
        </div>
      )}
    </div>
  )
}
