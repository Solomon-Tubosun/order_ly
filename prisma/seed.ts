import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const restaurant = await prisma.restaurant.upsert({
    where: { slug: "default" },
    update: {},
    create: {
      name: "Savoria Bistro",
      slug: "default",
      description: "A modern dining experience with locally-sourced ingredients and cozy ambiance.",
      phone: "+234 800 123 4567",
      email: "hello@savoria.com",
      address: "12 Victoria Island, Lagos, Nigeria",
      deliveryFee: 1500,
      minOrder: 3000,
      estimatedDeliveryMinutes: 35,
      isOpen: true,
    },
  })

  const guestUser = await prisma.user.upsert({
    where: { email: "guest@orderly.local" },
    update: {},
    create: {
      email: "guest@orderly.local",
      name: "Guest User",
      role: "CUSTOMER",
    },
  })

  const appetizers = await prisma.category.upsert({
    where: { restaurantId_name: { restaurantId: restaurant.id, name: "Appetizers" } },
    update: {},
    create: {
      name: "Appetizers",
      description: "Start your meal right",
      sortOrder: 1,
      restaurantId: restaurant.id,
    },
  })

  const mains = await prisma.category.upsert({
    where: { restaurantId_name: { restaurantId: restaurant.id, name: "Main Course" } },
    update: {},
    create: {
      name: "Main Course",
      description: "Hearty and flavorful main dishes",
      sortOrder: 2,
      restaurantId: restaurant.id,
    },
  })

  const desserts = await prisma.category.upsert({
    where: { restaurantId_name: { restaurantId: restaurant.id, name: "Desserts" } },
    update: {},
    create: {
      name: "Desserts",
      description: "Sweet endings",
      sortOrder: 3,
      restaurantId: restaurant.id,
    },
  })

  const drinks = await prisma.category.upsert({
    where: { restaurantId_name: { restaurantId: restaurant.id, name: "Beverages" } },
    update: {},
    create: {
      name: "Beverages",
      description: "Refreshing drinks",
      sortOrder: 4,
      restaurantId: restaurant.id,
    },
  })

  await prisma.menuItem.createMany({
    data: [
      { name: "Crispy Spring Rolls", description: "Vegetable spring rolls with sweet chili sauce", price: 2500, categoryId: appetizers.id, restaurantId: restaurant.id, isPopular: true, sortOrder: 1 },
      { name: "Chicken Wings", description: "Spicy buffalo wings with ranch dip", price: 3500, categoryId: appetizers.id, restaurantId: restaurant.id, isPopular: true, sortOrder: 2 },
      { name: "Bruschetta", description: "Toasted bread with tomatoes, garlic, and basil", price: 2200, categoryId: appetizers.id, restaurantId: restaurant.id, sortOrder: 3 },
      { name: "Grilled Chicken", description: "Herb-marinated grilled chicken with rice", price: 5500, categoryId: mains.id, restaurantId: restaurant.id, isPopular: true, sortOrder: 1 },
      { name: "Beef Burger", description: "Juicy beef patty with cheddar and fries", price: 4500, categoryId: mains.id, restaurantId: restaurant.id, isPopular: true, sortOrder: 2 },
      { name: "Pasta Alfredo", description: "Creamy Alfredo pasta with garlic bread", price: 4200, categoryId: mains.id, restaurantId: restaurant.id, sortOrder: 3 },
      { name: "Jollof Rice", description: "Nigerian jollof rice with chicken", price: 3800, categoryId: mains.id, restaurantId: restaurant.id, sortOrder: 4 },
      { name: "Chocolate Lava Cake", description: "Warm chocolate cake with molten center", price: 3000, categoryId: desserts.id, restaurantId: restaurant.id, isPopular: true, sortOrder: 1 },
      { name: "Ice Cream Sundae", description: "Vanilla ice cream with chocolate sauce", price: 2000, categoryId: desserts.id, restaurantId: restaurant.id, sortOrder: 2 },
      { name: "Fresh Juice", description: "Freshly squeezed orange or pineapple juice", price: 1500, categoryId: drinks.id, restaurantId: restaurant.id, sortOrder: 1 },
      { name: "Iced Tea", description: "Homemade iced tea with lemon", price: 1200, categoryId: drinks.id, restaurantId: restaurant.id, sortOrder: 2 },
      { name: "Smoothie", description: "Mixed berry or mango smoothie", price: 2500, categoryId: drinks.id, restaurantId: restaurant.id, sortOrder: 3 },
    ],
    skipDuplicates: true,
  })

  await prisma.table.createMany({
    data: [
      { number: 1, label: "Window", capacity: 2, restaurantId: restaurant.id },
      { number: 2, label: "Window", capacity: 2, restaurantId: restaurant.id },
      { number: 3, label: "Garden", capacity: 4, restaurantId: restaurant.id },
      { number: 4, label: "Garden", capacity: 4, restaurantId: restaurant.id },
      { number: 5, label: "Patio", capacity: 6, restaurantId: restaurant.id },
      { number: 6, label: "Patio", capacity: 6, restaurantId: restaurant.id },
      { number: 7, label: "Main", capacity: 8, restaurantId: restaurant.id },
      { number: 8, label: "Main", capacity: 8, restaurantId: restaurant.id },
    ],
    skipDuplicates: true,
  })

  console.log("Database seeded successfully!")
  console.log("Guest user ID:", guestUser.id)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
