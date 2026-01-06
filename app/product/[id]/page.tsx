import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { ProductGallery } from "@/components/product-gallery"
import { ProductInfo } from "@/components/product-info"
import { ProductReviews } from "@/components/product-reviews"
import { ProductGrid } from "@/components/product-grid"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

interface ProductPageProps {
  params: Promise<{ id: string }>
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch product with seller info
  const { data: product } = await supabase
    .from("products")
    .select("*, seller:users(*), category:categories(*)")
    .eq("id", id)
    .single()

  if (!product) {
    notFound()
  }

  // Fetch reviews
  const { data: reviews } = await supabase
    .from("product_reviews")
    .select("*, user:users(*)")
    .eq("product_id", id)
    .order("created_at", { ascending: false })
    .limit(10)

  // Fetch related products
  const { data: relatedProducts } = await supabase
    .from("products")
    .select("*, seller:users(*)")
    .eq("category_id", product.category_id)
    .neq("id", id)
    .eq("is_active", true)
    .limit(6)

  // Check if user has this product in cart
  const {
    data: { user },
  } = await supabase.auth.getUser()
  let cartItem = null
  if (user) {
    const { data } = await supabase.from("cart").select("*").eq("user_id", user.id).eq("product_id", id).single()
    cartItem = data
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6 overflow-x-auto">
        <Link href="/" className="hover:text-foreground whitespace-nowrap">
          Home
        </Link>
        <ChevronRight className="h-4 w-4 flex-shrink-0" />
        {product.category && (
          <>
            <Link href={`/categories/${product.category.id}`} className="hover:text-foreground whitespace-nowrap">
              {product.category.name}
            </Link>
            <ChevronRight className="h-4 w-4 flex-shrink-0" />
          </>
        )}
        <span className="text-foreground truncate">{product.name}</span>
      </nav>

      {/* Product Details */}
      <div className="grid lg:grid-cols-2 gap-8 mb-12">
        <ProductGallery images={product.images} name={product.name} />
        <ProductInfo product={product} cartItem={cartItem} isLoggedIn={!!user} />
      </div>

      {/* Reviews */}
      <ProductReviews
        reviews={reviews || []}
        productId={id}
        ratingAvg={product.rating_avg}
        ratingCount={product.rating_count}
      />

      {/* Related Products */}
      {relatedProducts && relatedProducts.length > 0 && (
        <div className="mt-12">
          <ProductGrid products={relatedProducts} title="Related Products" />
        </div>
      )}
    </div>
  )
}
