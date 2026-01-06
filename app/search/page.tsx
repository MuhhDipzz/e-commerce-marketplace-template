import { createClient } from "@/lib/supabase/server"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search } from "lucide-react"
import Link from "next/link"

interface SearchPageProps {
  searchParams: Promise<{
    q?: string
    category?: string
    sort?: string
    page?: string
  }>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  const query = params.q || ""
  const categoryId = params.category || ""
  const sort = params.sort || "newest"
  const page = Number.parseInt(params.page || "1")
  const perPage = 24

  const supabase = await createClient()

  // Fetch categories for filter
  const { data: categories } = await supabase.from("categories").select("*").order("name")

  // Build product query
  let productQuery = supabase.from("products").select("*, seller:users(*)", { count: "exact" }).eq("is_active", true)

  if (query) {
    productQuery = productQuery.ilike("name", `%${query}%`)
  }

  if (categoryId) {
    productQuery = productQuery.eq("category_id", categoryId)
  }

  // Sort
  switch (sort) {
    case "price_low":
      productQuery = productQuery.order("price", { ascending: true })
      break
    case "price_high":
      productQuery = productQuery.order("price", { ascending: false })
      break
    case "rating":
      productQuery = productQuery.order("rating_avg", { ascending: false })
      break
    case "popular":
      productQuery = productQuery.order("sold_count", { ascending: false })
      break
    default:
      productQuery = productQuery.order("created_at", { ascending: false })
  }

  // Pagination
  productQuery = productQuery.range((page - 1) * perPage, page * perPage - 1)

  const { data: products, count } = await productQuery

  const totalPages = Math.ceil((count || 0) / perPage)

  const selectedCategory = categories?.find((c) => c.id === categoryId)

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Search Header */}
      <div className="mb-6">
        <form className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" name="q" defaultValue={query} placeholder="Search products..." className="pl-10" />
          </div>
          <Button type="submit">Search</Button>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 items-center">
          <Select name="category" defaultValue={categoryId}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories?.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select name="sort" defaultValue={sort}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price_low">Price: Low to High</SelectItem>
              <SelectItem value="price_high">Price: High to Low</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
              <SelectItem value="popular">Most Popular</SelectItem>
            </SelectContent>
          </Select>

          {(query || categoryId) && (
            <Button variant="ghost" size="sm" asChild>
              <Link href="/search">Clear Filters</Link>
            </Button>
          )}
        </div>
      </div>

      {/* Results Info */}
      <div className="mb-4 text-sm text-muted-foreground">
        {query && <span>Search results for &quot;{query}&quot; </span>}
        {selectedCategory && <span>in {selectedCategory.name} </span>}
        <span>({count || 0} products)</span>
      </div>

      {/* Product Grid */}
      {products && products.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {page > 1 && (
                <Button variant="outline" asChild>
                  <Link href={`/search?q=${query}&category=${categoryId}&sort=${sort}&page=${page - 1}`}>Previous</Link>
                </Button>
              )}
              <span className="flex items-center px-4 text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Button variant="outline" asChild>
                  <Link href={`/search?q=${query}&category=${categoryId}&sort=${sort}&page=${page + 1}`}>Next</Link>
                </Button>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">No products found</h2>
          <p className="text-muted-foreground">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  )
}
