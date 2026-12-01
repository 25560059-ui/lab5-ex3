const cron = require('node-cron');
const Product = require('../models/Product');

async function generateInventoryReport() {
  return Product.aggregate([
    {
      $group: {
        _id: '$categoryId',
        totalProducts: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
        stockValue: { $sum: { $multiply: ['$price', '$quantity'] } },
      },
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'categoryDoc',
      },
    },
    {
      $unwind: {
        path: '$categoryDoc',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: 0,
        totalProducts: 1,
        totalQuantity: 1,
        stockValue: 1,
        category: { $ifNull: ['$categoryDoc.name', 'Uncategorized'] },
      },
    },
    {
      $sort: { stockValue: -1, category: 1 },
    },
  ]);
}

function startDailyInventoryReportJob() {
  const isTestMode = process.env.CRON_TEST_MODE !== 'false';
  // For testing, run every minute: '* * * * *'. In production: '0 0 * * *' (midnight).
  const schedule = isTestMode ? '* * * * *' : '0 0 * * *';

  return cron.schedule(
    schedule,
    async () => {
      console.log('[CRON] Running inventory report at', new Date().toISOString());
      try {
        const report = await generateInventoryReport();
        console.log('[CRON] Inventory by category:');
        console.table(report);
      } catch (error) {
        console.error('[CRON] Inventory report failed:', error.message);
      }
    },
    { timezone: 'Asia/Ho_Chi_Minh' }
  );
}

module.exports = { startDailyInventoryReportJob, generateInventoryReport };
