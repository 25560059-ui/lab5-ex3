require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const Category = require('./models/Category');
const Product = require('./models/Product');

async function seed() {
  await connectDB();

  await Product.deleteMany({});
  await Category.deleteMany({});

  const [beverage, fruit, food] = await Category.insertMany([
    { name: 'Beverage' },
    { name: 'Fruit' },
    { name: 'Food' },
  ]);

  const createdProducts = await Product.insertMany([
    { categoryId: beverage._id, name: 'Pepsi', quantity: 45, price: 15000 },
    { categoryId: beverage._id, name: 'CocaCola', quantity: 35, price: 15000 },
    { categoryId: beverage._id, name: 'Lavie', quantity: 150, price: 8000 },
    { categoryId: fruit._id, name: 'Apple', quantity: 50, price: 10000 },
    { categoryId: fruit._id, name: 'Banana', quantity: 30, price: 5000 },
    { categoryId: fruit._id, name: 'Update product', quantity: 2, price: 2549.5 },
    { categoryId: food._id, name: 'Meat', quantity: 5, price: 50000 },
    { categoryId: food._id, name: 'Egg', quantity: 20, price: 3000 },
  ]);

  console.log(`Seeded 3 categories and ${createdProducts.length} products.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
