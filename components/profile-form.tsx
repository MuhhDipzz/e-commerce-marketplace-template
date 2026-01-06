"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@/lib/types"
import { Loader2 } from "lucide-react"

interface ProfileFormProps {
  user: User | null
}

export function ProfileForm({ user }: ProfileFormProps) {
  const [name, setName] = useState(user?.name || "")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage(null)

    const supabase = createClient()

    try {
      const { error } = await supabase.from("users").update({ name }).eq("id", user?.id)

      if (error) throw error

      setMessage({ type: "success", text: "Profile updated successfully" })
      router.refresh()
    } catch {
      setMessage({ type: "error", text: "Failed to update profile" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleBecomeSeller = async () => {
    setIsLoading(true)
    setMessage(null)

    const supabase = createClient()

    try {
      const { error } = await supabase.from("users").update({ role: "seller" }).eq("id", user?.id)

      if (error) throw error

      setMessage({ type: "success", text: "You are now a seller!" })
      router.refresh()
    } catch {
      setMessage({ type: "error", text: "Failed to update role" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={user?.email || ""} disabled className="bg-secondary" />
          <p className="text-xs text-muted-foreground">Email cannot be changed</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Display Name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </div>

        <div className="space-y-2">
          <Label>Account Type</Label>
          <Input value={user?.role || "buyer"} disabled className="bg-secondary capitalize" />
        </div>

        {message && (
          <p
            className={`text-sm p-2 rounded ${
              message.type === "success" ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
            }`}
          >
            {message.text}
          </p>
        )}

        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
      </form>

      {/* Become Seller */}
      {user?.role === "buyer" && (
        <div className="border-t border-border pt-6">
          <h3 className="font-bold mb-2">Become a Seller</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Start selling on MarketHub and reach thousands of customers.
          </p>
          <Button variant="outline" onClick={handleBecomeSeller} disabled={isLoading} className="bg-transparent">
            Become a Seller
          </Button>
        </div>
      )}
    </div>
  )
}
