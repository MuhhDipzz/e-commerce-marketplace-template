import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AddressList } from "@/components/address-list"

export default async function AddressesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?redirect=/account/addresses")
  }

  const { data: addresses } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">Saved Addresses</h2>
      <AddressList addresses={addresses || []} userId={user.id} />
    </div>
  )
}
