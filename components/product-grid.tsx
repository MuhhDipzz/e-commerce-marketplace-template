import { ProductCard } from "@/components/product-card"
import type { Product } from "@/lib/types"

interface ProductGridProps {
  products: Product[]
  title?: string
  viewAllHref?: string
}

export function ProductGrid({ products, title, viewAllHref }: ProductGridProps) {
  if (products.length === 0) {
    return null
  }

  return (
    <section>
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{title}</h2>
          {viewAllHref && (
            <a href={viewAllHref} className="text-sm text-muted-foreground hover:text-foreground">
              View All
            </a>
          )}
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
