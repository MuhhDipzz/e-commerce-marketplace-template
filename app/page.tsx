import { createClient } from "@/lib/supabase/server"
import { BannerCarousel } from "@/components/banner-carousel"
import { CategoryIcon } from "@/components/category-icon"
import { FlashSaleStrip } from "@/components/flash-sale-strip"
import { ProductGrid } from "@/components/product-grid"

export default async function HomePage() {
  const supabase = await createClient()

  // Fetch categories
  const { data: categories } = await supabase.from("categories").select("*").order("name")

  // Fetch featured products with seller info
  const { data: products } = await supabase
    .from("products")
    .select("*, seller:users(*)")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(24)

  // For flash sale, just use a subset
  const flashSaleProducts = products?.slice(0, 6) || []
  const forYouProducts = products || []

  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      {/* Banner Carousel */}
      <BannerCarousel />

      {/* Categories Grid */}
      {categories && categories.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-4">Categories</h2>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
            {categories.map((category) => (
              <CategoryIcon key={category.id} category={category} />
            ))}
          </div>
        </section>
      )}

      {/* Flash Sale Strip */}
      <FlashSaleStrip products={flashSaleProducts} />

      {/* For You Products */}
      <ProductGrid products={forYouProducts} title="For You" viewAllHref="/search" />

      {/* Empty State */}
      {(!products || products.length === 0) && (
        <div className="text-center py-16">
          <h2 className="text-2xl font-bold mb-2">No Products Yet</h2>
          <p className="text-muted-foreground mb-4">Be the first seller to add products to the marketplace!</p>
        </div>
      )}
    </div>
  )
}
