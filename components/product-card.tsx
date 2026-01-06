import Image from "next/image"
import Link from "next/link"
import { Star, MapPin } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { Product } from "@/lib/types"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price)
  }

  return (
    <Link href={`/product/${product.id}`}>
      <Card className="group h-full overflow-hidden border-border hover:border-foreground/20 transition-all duration-200 hover:shadow-lg">
        <div className="aspect-square relative overflow-hidden bg-secondary">
          <Image
            src={
              product.images?.[0] || `/placeholder.svg?height=300&width=300&query=${encodeURIComponent(product.name)}`
            }
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <CardContent className="p-3">
          <h3 className="font-medium text-sm line-clamp-2 mb-1 group-hover:text-primary/80">{product.name}</h3>
          <p className="font-bold text-lg">{formatPrice(product.price)}</p>
          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
            {product.rating_count > 0 && (
              <div className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-foreground text-foreground" />
                <span>{product.rating_avg?.toFixed(1)}</span>
                <span className="text-muted-foreground/60">({product.rating_count})</span>
              </div>
            )}
            {product.sold_count > 0 && <span>{product.sold_count} sold</span>}
          </div>
          {product.seller && (
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span className="truncate">{product.seller.name || "Seller"}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
