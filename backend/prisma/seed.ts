import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clean old records
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.restaurant.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  const customerPassword = await bcrypt.hash("password123", 10);
  const adminPassword = await bcrypt.hash("password123", 10);

  const customerUser = await prisma.user.create({
    data: {
      name: "John Doe",
      email: "customer@quickbite.com",
      password: customerPassword,
      role: "CUSTOMER"
    }
  });

  const adminUser = await prisma.user.create({
    data: {
      name: "Jane Smith",
      email: "admin@quickbite.com",
      password: adminPassword,
      role: "ADMIN"
    }
  });

  console.log(`✅ Users created:
    - Customer: ${customerUser.email} (password: password123)
    - Admin: ${adminUser.email} (password: password123)`);

  // Create Restaurants and MenuItems
  const r1 = await prisma.restaurant.create({
    data: {
      name: "Pizza Palace",
      address: "123 Main Street, Foodville",
      rating: 4.5,
      menuItems: {
        create: [
          { name: "Margherita Pizza", price: 199, category: "Pizza" },
          { name: "Pepperoni Pizza", price: 299, category: "Pizza" },
          { name: "Garlic Breadsticks", price: 99, category: "Sides" },
          { name: "Cold Brew Soda", price: 49, category: "Beverages" }
        ]
      }
    }
  });

  const r2 = await prisma.restaurant.create({
    data: {
      name: "Burger Club",
      address: "456 Burger Lane, Grillsby",
      rating: 4.2,
      menuItems: {
        create: [
          { name: "Classic Cheeseburger", price: 129, category: "Burgers" },
          { name: "Double Grill Burger", price: 189, category: "Burgers" },
          { name: "Crispy French Fries", price: 89, category: "Sides" },
          { name: "Chocolate Fudge Milkshake", price: 119, category: "Beverages" }
        ]
      }
    }
  });

  const r3 = await prisma.restaurant.create({
    data: {
      name: "Green Garden Cafê",
      address: "789 Leafy Way, Healthtown",
      rating: 4.7,
      menuItems: {
        create: [
          { name: "Classic Caesar Salad", price: 149, category: "Salads" },
          { name: "Smashed Avocado Toast", price: 179, category: "Breakfast" },
          { name: "Fresh Seasonal Fruit Bowl", price: 129, category: "Snacks" },
          { name: "Organic Matcha Latte", price: 139, category: "Beverages" }
        ]
      }
    }
  });

  console.log("✅ Restaurants and Menu composition seeded successfully.");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
