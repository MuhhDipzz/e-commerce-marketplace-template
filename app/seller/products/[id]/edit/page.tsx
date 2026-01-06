import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { ProductForm } from "@/components/product-form"

interface EditProductPageProps {
  params: Promise<{ id: string }>
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?redirect=/seller/products")
  }

  const { data: product } = await supabase.from("products").select("*").eq("id", id).eq("seller_id", user.id).single()

  if (!product) {
    notFound()
  }

  const { data: categories } = await supabase.from("categories").select("*").order("name")

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Edit Product</h2>
      <ProductForm categories={categories || []} sellerId={user.id} product={product} />
    </div>
  )
}
