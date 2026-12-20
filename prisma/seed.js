
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const menu = [
    {
      name: "Pizza",
      products: [
        { name: "Margherita Pizza", price: 249, description: "Classic cheese pizza" },
        { name: "Farmhouse Pizza", price: 299, description: "Loaded vegetable pizza" }
      ]
    },
    {
      name: "Burgers",
      products: [
        { name: "Classic Burger", price: 149, description: "Fresh vegetable burger" },
        { name: "Cheese Burger", price: 179, description: "Burger with melted cheese" }
      ]
    },
    {
      name: "Pasta",
      products: [
        { name: "Creamy White Pasta", price: 199, description: "Creamy white sauce pasta" },
        { name: "Red Sauce Pasta", price: 189, description: "Italian red sauce pasta" }
      ]
    },
    {
      name: "Desserts",
      products: [
        { name: "Chocolate Cake", price: 129, description: "Rich chocolate dessert" },
        { name: "Brownie", price: 99, description: "Chocolate brownie" }
      ]
    }
  ];

  for (const categoryData of menu) {
    const category = await prisma.category.upsert({
      where: { name: categoryData.name },
      update: {},
      create: { name: categoryData.name }
    });

    for (const product of categoryData.products) {
      const existing = await prisma.product.findFirst({
        where: {
          name: product.name,
          categoryId: category.id
        }
      });

      if (!existing) {
        await prisma.product.create({
          data: {
            ...product,
            price: product.price,
            categoryId: category.id
          }
        });
      }
    }
  }

  console.log("DineDesk sample menu added successfully!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
