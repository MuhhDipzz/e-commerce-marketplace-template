"use client"

import { useRouter } from "next/navigation"
import { MoreHorizontal, Truck, CheckCircle2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"

interface SellerOrderActionsProps {
  orderId: string
  currentStatus: string
}

export function SellerOrderActions({ orderId, currentStatus }: SellerOrderActionsProps) {
  const router = useRouter()

  const updateStatus = async (status: string) => {
    const supabase = createClient()
    await supabase.from("orders").update({ status, updated_at: new Date().toISOString() }).eq("id", orderId)
    router.refresh()
  }

  const canProcess = currentStatus === "paid"
  const canShip = currentStatus === "processing"
  const canDeliver = currentStatus === "shipped"
  const canCancel = ["pending", "paid"].includes(currentStatus)

  if (!canProcess && !canShip && !canDeliver && !canCancel) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canProcess && (
          <DropdownMenuItem onClick={() => updateStatus("processing")}>
            <Truck className="h-4 w-4 mr-2" />
            Mark as Processing
          </DropdownMenuItem>
        )}
        {canShip && (
          <DropdownMenuItem onClick={() => updateStatus("shipped")}>
            <Truck className="h-4 w-4 mr-2" />
            Mark as Shipped
          </DropdownMenuItem>
        )}
        {canDeliver && (
          <DropdownMenuItem onClick={() => updateStatus("delivered")}>
            <CheckCircle2 className="h-4 w-4 mr-2" />
            Mark as Delivered
          </DropdownMenuItem>
        )}
        {canCancel && (
          <DropdownMenuItem className="text-destructive" onClick={() => updateStatus("cancelled")}>
            <XCircle className="h-4 w-4 mr-2" />
            Cancel Order
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
