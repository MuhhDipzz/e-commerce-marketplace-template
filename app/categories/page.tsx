import { createClient } from "@/lib/supabase/server"
import { CategoryIcon } from "@/components/category-icon"

export default async function CategoriesPage() {
  const supabase = await createClient()
  const { data: categories } = await supabase.from("categories").select("*").order("name")

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">All Categories</h1>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
        {categories?.map((category) => (
          <CategoryIcon key={category.id} category={category} />
        ))}
      </div>

      {(!categories || categories.length === 0) && (
        <div className="text-center py-16 text-muted-foreground">No categories found</div>
      )}
    </div>
  )
}
