# OrderLy - Restaurant Ordering System Architecture

## 1. Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Next.js 16 (App Router) + React 19 |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | BetterAuth |
| Validation | Zod |
| Forms | React Hook Form |
| UI | ShadCN + Tailwind CSS v4 |
| Language | TypeScript |

## 2. Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── (customer)/
│   │   ├── menu/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── orders/
│   │   └── track/[orderId]/
│   ├── (kitchen)/
│   │   ├── orders/
│   │   └── menu/
│   ├── (admin)/
│   │   ├── dashboard/
│   │   ├── menu/
│   │   ├── tables/
│   │   └── orders/
│   ├── api/
│   │   ├── auth/[...all]/route.ts
│   │   ├── webhook/route.ts
│   │   ├── menu/route.ts
│   │   ├── orders/route.ts
│   │   └── tables/route.ts
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── auth/
│   ├── menu/
│   ├── cart/
│   ├── checkout/
│   ├── orders/
│   ├── kitchen/
│   ├── admin/
│   └── ui/ (ShadCN overrides)
├── lib/
│   ├── auth/
│   ├── db/
│   ├── validations/
│   ├── utils/
│   └── types/
├── hooks/
└── prisma/
    └── schema.prisma
```

## 3. Database Schema

### 3.1 Core Models

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ---- BetterAuth managed tables (extended) ----
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified Boolean   @default(false)
  image         String?
  role          Role      @default(CUSTOMER)
  phone         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  accounts      Account[]
  sessions      Session[]

  addresses     Address[]
  orders        Order[]
  cartItems     CartItem[]
  notifications Notification[]

  @@map("users")
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model Verification {
  id         String   @id @default(cuid())
  identifier String
  value      String
  expires    DateTime

  @@map("verifications")
}

// ---- Restaurant domain models ----

model Restaurant {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  description String?
  logo        String?
  coverImage  String?
  phone       String
  email       String
  address     String
  latitude    Float?
  longitude   Float?
  isOpen      Boolean  @default(true)
  deliveryFee Decimal  @default(0) @db.Decimal(10, 2)
  minOrder    Decimal  @default(0) @db.Decimal(10, 2)
  estimatedDeliveryMinutes Int @default(30)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  categories  Category[]
  menuItems   MenuItem[]
  tables      Table[]
  orders      Order[]
  settings    RestaurantSetting[]

  @@map("restaurants")
}

model RestaurantSetting {
  id          String   @id @default(cuid())
  restaurantId String
  restaurant   Restaurant @relation(fields: [restaurantId], references: [id], onDelete: Cascade)
  key         String
  value       String

  @@unique([restaurantId, key])
  @@map("restaurant_settings")
}

model Category {
  id          String    @id @default(cuid())
  name        String
  description String?
  sortOrder   Int       @default(0)
  isVisible   Boolean   @default(true)
  restaurantId String
  restaurant   Restaurant @relation(fields: [restaurantId], references: [id], onDelete: Cascade)
  menuItems   MenuItem[]

  @@unique([restaurantId, name])
  @@index([restaurantId])
  @@map("categories")
}

model MenuItem {
  id            String    @id @default(cuid())
  name          String
  description   String?
  price         Decimal   @db.Decimal(10, 2)
  image         String?
  isAvailable   Boolean   @default(true)
  isPopular     Boolean   @default(false)
  sortOrder     Int       @default(0)
  categoryId    String
  category      Category  @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  restaurantId  String
  restaurant    Restaurant @relation(fields: [restaurantId], references: [id], onDelete: Cascade)

  orderItems    OrderItem[]

  @@index([restaurantId])
  @@index([categoryId])
  @@map("menu_items")
}

model Table {
  id          String    @id @default(cuid())
  number      Int
  label       String?
  capacity    Int
  qrCode      String?
  isActive    Boolean   @default(true)
  restaurantId String
  restaurant   Restaurant @relation(fields: [restaurantId], references: [id], onDelete: Cascade)
  orders      Order[]

  @@unique([restaurantId, number])
  @@index([restaurantId])
  @@map("tables")
}

model Address {
  id          String    @id @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  label       String    @default("Home")
  street      String
  city        String
  state       String
  postalCode  String
  country     String    @default("NG")
  isDefault   Boolean   @default(false)
  instructions String?

  orders      Order[]

  @@index([userId])
  @@map("addresses")
}

model CartItem {
  id          String    @id @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  menuItemId  String
  menuItem    MenuItem  @relation(fields: [menuItemId], references: [id], onDelete: Cascade)
  quantity    Int       @default(1)
  notes       String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@unique([userId, menuItemId])
  @@index([userId])
  @@map("cart_items")
}

model Order {
  id                  String      @id @default(cuid())
  orderNumber         String      @unique @default(cuid())
  status              OrderStatus @default(PENDING)
  type                OrderType

  // Dine-in fields
  tableId             String?
  table               Table?      @relation(fields: [tableId], references: [id])
  guests              Int?
  serverName          String?

  // Delivery fields
  deliveryAddressId   String?
  deliveryAddress     Address?    @relation(fields: [deliveryAddressId], references: [id])
  deliveryFee         Decimal?    @db.Decimal(10, 2)
  estimatedDelivery   DateTime?

  // Common fields
  subtotal            Decimal     @db.Decimal(10, 2)
  tax                 Decimal     @default(0) @db.Decimal(10, 2)
  discount            Decimal     @default(0) @db.Decimal(10, 2)
  total               Decimal     @db.Decimal(10, 2)
  paymentMethod       PaymentMethod
  paymentStatus       PaymentStatus @default(PENDING)
  paymentReference    String?
  notes               String?
  customerName        String?
  customerPhone       String?

  userId              String
  user                User        @relation(fields: [userId], references: [id])
  restaurantId        String
  restaurant          Restaurant  @relation(fields: [restaurantId], references: [id])

  orderItems          OrderItem[]
  payments            Payment[]
  statusHistory       OrderStatusHistory[]
  notifications       Notification[]

  createdAt           DateTime    @default(now())
  updatedAt           DateTime    @updatedAt

  @@index([userId])
  @@index([restaurantId])
  @@index([status])
  @@index([type])
  @@index([createdAt])
  @@map("orders")
}

model OrderItem {
  id          String    @id @default(cuid())
  quantity    Int
  unitPrice   Decimal   @db.Decimal(10, 2)
  totalPrice  Decimal   @db.Decimal(10, 2)
  notes       String?
  orderId     String
  order       Order     @relation(fields: [orderId], references: [id], onDelete: Cascade)
  menuItemId  String
  menuItem    MenuItem  @relation(fields: [menuItemId], references: [id])

  @@index([orderId])
  @@map("order_items")
}

model OrderStatusHistory {
  id          String      @id @default(cuid())
  status      OrderStatus
  notes       String?
  orderId     String
  order       Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)
  changedBy   String?
  createdAt   DateTime    @default(now())

  @@index([orderId])
  @@map("order_status_history")
}

model Payment {
  id          String      @id @default(cuid())
  amount      Decimal     @db.Decimal(10, 2)
  method      PaymentMethod
  status      PaymentStatus @default(PENDING)
  reference   String?
  transactionId String?
  metadata    Json?
  orderId     String
  order       Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  @@index([orderId])
  @@map("payments")
}

model Notification {
  id        String       @id @default(cuid())
  userId    String
  user      User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  orderId   String?
  order     Order?       @relation(fields: [orderId], references: [id])
  title     String
  message   String
  type      NotificationType
  isRead    Boolean      @default(false)
  createdAt DateTime     @default(now())

  @@index([userId])
  @@index([isRead])
  @@map("notifications")
}

enum Role {
  CUSTOMER
  KITCHEN
  ADMIN
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PREPARING
  READY
  COMPLETED
  CANCELLED
}

enum OrderType {
  DINE_IN
  DELIVERY
}

enum PaymentMethod {
  CASH
  CARD
  MOBILE_MONEY
}

enum PaymentStatus {
  PENDING
  COMPLETED
  FAILED
  REFUNDED
}

enum NotificationType {
  ORDER_CONFIRMED
  ORDER_READY
  ORDER_DELIVERED
  PAYMENT_RECEIVED
  PROMOTION
}
```

## 4. BetterAuth Configuration

### 4.1 Auth Setup

```typescript
// lib/auth.ts
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { prisma } from "@/lib/db"

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "CUSTOMER",
      },
      phone: {
        type: "string",
        required: false,
      },
    },
  },
})

export type Session = typeof auth.$Infer.Session
```

## 5. Validation Schemas (Zod)

### 5.1 Core Validations

```typescript
// lib/validations/auth.ts
export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
})

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

// lib/validations/menu.ts
export const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
  description: z.string().optional(),
  sortOrder: z.number().int().nonnegative().default(0),
  isVisible: z.boolean().default(true),
})

export const createMenuItemSchema = z.object({
  name: z.string().min(1, "Item name is required"),
  description: z.string().max(500).optional(),
  price: z.number().positive("Price must be positive"),
  image: z.string().url().optional().or(z.literal("")),
  categoryId: z.string().min(1, "Category is required"),
  isAvailable: z.boolean().default(true),
  isPopular: z.boolean().default(false),
  sortOrder: z.number().int().nonnegative().default(0),
})

// lib/validations/orders.ts
export const createOrderSchema = z.object({
  type: z.enum(["DINE_IN", "DELIVERY"]),
  items: z.array(z.object({
    menuItemId: z.string().min(1),
    quantity: z.number().int().positive(),
    notes: z.string().optional().default(""),
  })).min(1, "Order must have at least one item"),
  
  // Dine-in fields
  tableId: z.string().optional(),
  guests: z.number().int().positive().optional(),
  serverName: z.string().optional(),
  
  // Delivery fields
  deliveryAddressId: z.string().optional(),
  notes: z.string().max(500).optional(),
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PREPARING", "READY", "COMPLETED", "CANCELLED"]),
  notes: z.string().optional(),
})

// lib/validations/cart.ts
export const addToCartSchema = z.object({
  menuItemId: z.string().min(1),
  quantity: z.number().int().positive().default(1),
  notes: z.string().max(200).optional().default(""),
})

// lib/validations/address.ts
export const createAddressSchema = z.object({
  label: z.string().min(1, "Label is required"),
  street: z.string().min(1, "Street is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  postalCode: z.string().min(1, "Postal code is required"),
  country: z.string().default("NG"),
  instructions: z.string().max(200).optional(),
  isDefault: z.boolean().default(false),
})

// lib/validations/table.ts
export const createTableSchema = z.object({
  number: z.number().int().positive(),
  label: z.string().optional(),
  capacity: z.number().int().positive(),
  isActive: z.boolean().default(true),
})

// lib/validations/restaurant.ts
export const createRestaurantSchema = z.object({
  name: z.string().min(1, "Restaurant name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email("Invalid email"),
  address: z.string().min(1, "Address is required"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  deliveryFee: z.number().nonnegative().default(0),
  minOrder: z.number().nonnegative().default(0),
  estimatedDeliveryMinutes: z.number().int().positive().default(30),
})
```

## 6. Form Patterns (React Hook Form + ShadCN)

### 6.1 Standard Form Pattern

```typescript
// components/shared/form-wrapper.tsx
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form } from "@/components/ui/form"
import { Button } from "@/components/ui/button"

type FormWrapperProps<T> = {
  schema: z.ZodSchema<T>
  defaultValues: T
  onSubmit: (data: T) => Promise<void> | void
  children: (form: ReturnType<typeof useForm<T>>) => React.ReactNode
  submitLabel?: string
  isLoading?: boolean
}

export function FormWrapper<T>({
  schema,
  defaultValues,
  onSubmit,
  children,
  submitLabel = "Submit",
  isLoading = false,
}: FormWrapperProps<T>) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {children(form)}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Submitting..." : submitLabel}
        </Button>
      </form>
    </Form>
  )
}
```

### 6.2 Key ShadCN Components Needed

```typescript
// components/ui/ - Generated via shadcn add
// Required components:
// - button, input, textarea, select, checkbox, radio-group
// - form, label, card, dialog, drawer
// - toast, sonner (toast provider)
// - table, badge, skeleton, separator
// - tabs, accordion, scroll-area
// - dropdown-menu, popover, calendar
// - command (cmdk for search)
// - avatar
```

## 7. API Routes Structure

### 7.1 Route Organization

```
app/api/
├── auth/
│   └── [...all]/route.ts          → BetterAuth handler
├── webhook/
│   └── route.ts                   → Payment webhooks
├── menu/
│   ├── categories/
│   │   ├── route.ts               → GET (list), POST (create)
│   │   └── [id]/route.ts         → GET, PATCH, DELETE
│   └── items/
│       ├── route.ts               → GET (list), POST (create)
│       └── [id]/route.ts         → GET, PATCH, DELETE
├── orders/
│   ├── route.ts                   → GET (list user orders), POST (create)
│   └── [id]/
│       ├── route.ts              → GET (single), PATCH (update)
│       ├── status/route.ts       → PATCH (update status)
│       └── cancel/route.ts       → POST (cancel)
├── tables/
│   ├── route.ts                   → GET, POST
│   └── [id]/route.ts             → GET, PATCH, DELETE
├── cart/
│   ├── route.ts                   → GET (user cart), POST (add item)
│   └── [id]/route.ts             → DELETE (remove item)
├── addresses/
│   ├── route.ts                   → GET, POST
│   └── [id]/route.ts             → GET, PATCH, DELETE
├── checkout/
│   └── route.ts                   → POST (initiate payment)
└── notifications/
    ├── route.ts                   → GET (user notifications)
    └── [id]/read/route.ts        → PATCH (mark as read)
```

## 8. State Management

```typescript
// Using React Server Actions for mutations + Server Components for reads
// Client state via React Context for cart count, auth status, theme

// hooks/use-cart.ts
export function useCart() {
  // Tracks cart count, syncs with server on changes
}

// hooks/use-orders.ts
export function useOrders(filters?: OrderFilters) {
  // Paginated, filtered order list
}

// hooks/use-menu.ts
export function useMenu() {
  // Categories + items, with availability check
}
```

## 9. Security & Access Control

```typescript
// lib/auth/permissions.ts
export const PERMISSIONS = {
  CUSTOMER: ["order:create", "order:read:own", "menu:read"],
  KITCHEN: ["order:read", "order:update:status", "menu:read"],
  ADMIN: ["*"],
} as const

export function hasPermission(role: Role, permission: string): boolean {
  const rolePerms = PERMISSIONS[role]
  if (!rolePerms) return false
  return rolePerms.includes("*") || rolePerms.includes(permission)
}
```

## 10. Order Flow

### 10.1 Dine-In Flow
1. Customer scans QR code → Table selection
2. Browse menu by category
3. Add items to cart
4. Checkout → Specify table/guests
5. Kitchen receives order → Status: PENDING → CONFIRMED → PREPARING → READY
6. Server marks as delivered → Status: READY → COMPLETED
7. Payment collected (Cash/Card)

### 10.2 Delivery Flow
1. Customer opens app → Selects delivery
2. Browse menu
3. Add items to cart
4. Checkout → Select/Add delivery address
5. Payment processing
6. Kitchen receives order
7. Driver assigned (future: integrate delivery tracking)
8. Order delivered → Status: READY → COMPLETED

## 11. Implementation Phases

| Phase | Scope |
|-------|-------|
| 1 | Auth (BetterAuth), Restaurant setup, Menu management, Basic ordering (Dine-in only) |
| 2 | Delivery flow, Address management, Payment integration, Order tracking |
| 3 | Kitchen display system, Notifications, Admin dashboard, Analytics |
| 4 | Promotions, Reviews, Driver app, Multi-restaurant support |
