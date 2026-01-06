"use client"

import { useEffect, useState } from "react"
import { Zap } from "lucide-react"
import { ProductCard } from "@/components/product-card"
import type { Product } from "@/lib/types"

interface FlashSaleStripProps {
  products: Product[]
}

export function FlashSaleStrip({ products }: FlashSaleStripProps) {
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59,
  })

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 }
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 }
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 }
        }
        return { hours: 23, minutes: 59, seconds: 59 }
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  if (products.length === 0) {
    return null
  }

  return (
    <section className="bg-foreground text-background rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 fill-current" />
          <h2 className="text-xl font-bold">Flash Sale</h2>
        </div>
        <div className="flex items-center gap-1 font-mono text-sm">
          <span>Ends in</span>
          <span className="bg-background text-foreground px-2 py-1 rounded">
            {String(timeLeft.hours).padStart(2, "0")}
          </span>
          :
          <span className="bg-background text-foreground px-2 py-1 rounded">
            {String(timeLeft.minutes).padStart(2, "0")}
          </span>
          :
          <span className="bg-background text-foreground px-2 py-1 rounded">
            {String(timeLeft.seconds).padStart(2, "0")}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {products.slice(0, 6).map((product) => (
          <div key={product.id} className="bg-background rounded-lg">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  )
}
