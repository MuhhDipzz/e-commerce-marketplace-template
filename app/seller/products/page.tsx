import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Plus, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SellerProductActions } from "@/components/seller-product-actions"

export default async function SellerProductsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?redirect=/seller/products")
  }

  const { data: products } = await supabase
    .from("products")
    .select("*, category:categories(*)")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false })

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">My Products</h2>
        <Button asChild>
          <Link href="/seller/products/new">
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Link>
        </Button>
      </div>

      {products && products.length > 0 ? (
        <div className="border border-border rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-secondary/50">
              <tr>
                <th className="text-left p-4 font-medium">Product</th>
                <th className="text-left p-4 font-medium hidden sm:table-cell">Category</th>
                <th className="text-left p-4 font-medium">Price</th>
                <th className="text-left p-4 font-medium hidden md:table-cell">Stock</th>
                <th className="text-left p-4 font-medium hidden md:table-cell">Status</th>
                <th className="text-right p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t border-border">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 relative rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                        <Image
                          src={
                            product.images?.[0] ||
                            `/placeholder.svg?height=48&width=48&query=${encodeURIComponent(product.name) || "/placeholder.svg"}`
                          }
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.sold_count} sold</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 hidden sm:table-cell">
                    <span className="text-sm text-muted-foreground">{product.category?.name || "-"}</span>
                  </td>
                  <td className="p-4">
                    <span className="font-medium">{formatPrice(product.price)}</span>
                  </td>
                  <td className="p-4 hidden md:table-cell">
                    <span className={`text-sm ${product.stock === 0 ? "text-destructive" : ""}`}>{product.stock}</span>
                  </td>
                  <td className="p-4 hidden md:table-cell">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        product.is_active ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {product.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <SellerProductActions product={product} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold mb-2">No products yet</h3>
          <p className="text-muted-foreground mb-4">Start adding products to your store</p>
          <Button asChild>
            <Link href="/seller/products/new">
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Product
            </Link>
          </Button>
        </div>
      )}
    </div>
  )
}
