export type Role = "CUSTOMER" | "KITCHEN" | "ADMIN"

export type OrderType = "DINE_IN" | "DELIVERY"
export type OrderStatus = "PENDING" | "CONFIRMED" | "PREPARING" | "READY" | "COMPLETED" | "CANCELLED"
export type PaymentMethod = "CASH" | "CARD" | "MOBILE_MONEY"
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED"
export type NotificationType = "ORDER_CONFIRMED" | "ORDER_READY" | "ORDER_DELIVERED" | "PAYMENT_RECEIVED" | "PROMOTION"

export interface User {
  id: string
  name: string | null
  email: string
  role: Role
  phone: string | null
}

export interface Category {
  id: string
  name: string
  description?: string
  sortOrder: number
  isVisible: boolean
}

export interface MenuItem {
  id: string
  name: string
  description?: string
  price: number
  image?: string
  isAvailable: boolean
  isPopular: boolean
  sortOrder: number
  categoryId: string
  category: Category
}

export interface CartItem {
  id: string
  menuItem: MenuItem
  quantity: number
  notes?: string
}

export interface OrderItem {
  id: string
  quantity: number
  unitPrice: number
  totalPrice: number
  notes?: string
  menuItem: MenuItem
}

export interface Order {
  id: string
  orderNumber: string
  status: OrderStatus
  type: OrderType
  subtotal: number
  tax: number
  discount: number
  total: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  notes?: string
  customerName?: string
  customerPhone?: string
  createdAt: string
  updatedAt: string
  orderItems: OrderItem[]
  table?: { id: string; number: number; label?: string }
  deliveryAddress?: { id: string; street: string; city: string; state: string; postalCode: string }
}

export interface Table {
  id: string
  number: number
  label?: string
  capacity: number
  qrCode?: string
  isActive: boolean
}

export interface Address {
  id: string
  label: string
  street: string
  city: string
  state: string
  postalCode: string
  country: string
  isDefault: boolean
  instructions?: string
}

export interface Restaurant {
  id: string
  name: string
  slug: string
  description?: string
  isOpen: boolean
  deliveryFee: number
  minOrder: number
  estimatedDeliveryMinutes: number
}

export interface OrderStatusHistory {
  id: string
  status: OrderStatus
  notes?: string
  changedBy?: string
  createdAt: string
}
