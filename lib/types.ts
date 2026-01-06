export interface User {
  id: string
  email: string
  name: string | null
  role: "buyer" | "seller" | "admin"
  avatar_url: string | null
  created_at: string
}

export interface Category {
  id: string
  name: string
  icon: string | null
  created_at: string
}

export interface Product {
  id: string
  seller_id: string
  name: string
  description: string | null
  price: number
  stock: number
  images: string[]
  category_id: string | null
  rating_avg: number
  rating_count: number
  sold_count: number
  is_active: boolean
  created_at: string
  updated_at: string
  seller?: User
  category?: Category
}

export interface CartItem {
  id: string
  user_id: string
  product_id: string
  quantity: number
  created_at: string
  product?: Product
}

export interface Order {
  id: string
  user_id: string
  total_price: number
  status: "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled"
  shipping_address: string | null
  shipping_name: string | null
  shipping_phone: string | null
  created_at: string
  updated_at: string
  items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  seller_id: string
  product_name: string
  product_image: string | null
  quantity: number
  price: number
  created_at: string
}

export interface ProductReview {
  id: string
  product_id: string
  user_id: string
  order_id: string | null
  rating: number
  comment: string | null
  created_at: string
  user?: User
}

export interface Address {
  id: string
  user_id: string
  label: string
  recipient_name: string
  phone: string
  address_line: string
  city: string
  postal_code: string | null
  is_default: boolean
  created_at: string
}
