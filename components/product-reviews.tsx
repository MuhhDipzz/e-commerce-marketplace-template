import { Star } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import type { ProductReview } from "@/lib/types"

interface ProductReviewsProps {
  reviews: ProductReview[]
  productId: string
  ratingAvg: number
  ratingCount: number
}

export function ProductReviews({ reviews, ratingAvg, ratingCount }: ProductReviewsProps) {
  return (
    <div className="border border-border rounded-xl p-6">
      <h2 className="text-xl font-bold mb-4">Customer Reviews</h2>

      {/* Rating Summary */}
      <div className="flex items-center gap-4 mb-6">
        <div className="text-center">
          <div className="text-4xl font-bold">{ratingAvg?.toFixed(1) || "0.0"}</div>
          <div className="flex items-center justify-center gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-4 w-4 ${
                  star <= Math.round(ratingAvg || 0) ? "fill-foreground text-foreground" : "text-muted-foreground/30"
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-1">{ratingCount} reviews</p>
        </div>
      </div>

      <Separator className="mb-6" />

      {/* Reviews List */}
      {reviews.length > 0 ? (
        <div className="space-y-6">
          {reviews.map((review) => (
            <div key={review.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm font-medium">
                    {review.user?.name?.charAt(0) || "U"}
                  </div>
                  <span className="font-medium">{review.user?.name || "Anonymous"}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(review.created_at).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-3 w-3 ${
                      star <= review.rating ? "fill-foreground text-foreground" : "text-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
              {review.comment && <p className="text-sm text-muted-foreground">{review.comment}</p>}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-8">No reviews yet. Be the first to review this product!</p>
      )}
    </div>
  )
}
