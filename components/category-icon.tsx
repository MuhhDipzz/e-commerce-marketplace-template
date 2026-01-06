import Link from "next/link"
import { Smartphone, Shirt, Home, Heart, Dumbbell, BookOpen, Coffee, Gamepad2, type LucideIcon } from "lucide-react"
import type { Category } from "@/lib/types"

const iconMap: Record<string, LucideIcon> = {
  Smartphone,
  Shirt,
  Home,
  Heart,
  Dumbbell,
  BookOpen,
  Coffee,
  Gamepad2,
}

interface CategoryIconProps {
  category: Category
}

export function CategoryIcon({ category }: CategoryIconProps) {
  const Icon = iconMap[category.icon || ""] || Smartphone

  return (
    <Link
      href={`/categories/${category.id}`}
      className="flex flex-col items-center gap-2 p-4 rounded-xl hover:bg-secondary transition-colors group"
    >
      <div className="w-14 h-14 rounded-full bg-secondary group-hover:bg-background flex items-center justify-center transition-colors">
        <Icon className="h-6 w-6" />
      </div>
      <span className="text-xs font-medium text-center line-clamp-2">{category.name}</span>
    </Link>
  )
}
