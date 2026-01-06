import type React from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { SellerSidebar } from "@/components/seller-sidebar"

export default async function SellerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?redirect=/seller")
  }

  const { data: userData } = await supabase.from("users").select("*").eq("id", user.id).single()

  if (userData?.role !== "seller" && userData?.role !== "admin") {
    redirect("/account")
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Seller Center</h1>
      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-1">
          <SellerSidebar />
        </div>
        <div className="lg:col-span-4">{children}</div>
      </div>
    </div>
  )
}
