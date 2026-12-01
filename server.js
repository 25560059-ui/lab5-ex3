require('dotenv').config();
const express = require('express');
const { connectDB } = require('./config/db');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const { startDailyInventoryReportJob } = require('./jobs/dailyInventoryReport');
const { startAutoArchiveProductsJob } = require('./jobs/autoArchiveProducts');

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ success: true, pid: process.pid, uptime: process.uptime() });
});

app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/products', productRoutes);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    // Register scheduled jobs only after MongoDB is connected
    startDailyInventoryReportJob();
    startAutoArchiveProductsJob();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  });
