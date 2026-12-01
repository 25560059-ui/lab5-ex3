const cron = require('node-cron');
const Product = require('../models/Product');

const TWO_MINUTES_MS = 2 * 60 * 1000;
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

async function archiveOutOfStockProducts(windowMs) {
  const cutoff = new Date(Date.now() - windowMs);
  const result = await Product.updateMany(
    {
      status: { $ne: 'archived' },
      quantity: 0,
      updatedAt: { $lte: cutoff },
    },
    {
      $set: { status: 'archived' },
    }
  );
  return result.modifiedCount ?? 0;
}

function startAutoArchiveProductsJob() {
  const isTestMode = process.env.CRON_TEST_MODE !== 'false';
  // For testing in class: run every minute with a 2-minute inactivity window.
  // In production: run every hour ('0 * * * *') with a 24-hour inactivity window.
  const schedule = isTestMode ? '* * * * *' : '0 * * * *';
  const windowMs = isTestMode ? TWO_MINUTES_MS : TWENTY_FOUR_HOURS_MS;

  return cron.schedule(
    schedule,
    async () => {
      console.log('[CRON] Running auto-archive at', new Date().toISOString());
      try {
        const archivedCount = await archiveOutOfStockProducts(windowMs);
        console.log(`[CRON] Auto-archive: ${archivedCount} product(s) archived`);
      } catch (error) {
        console.error('[CRON] Auto-archive failed:', error.message);
      }
    },
    { timezone: 'Asia/Ho_Chi_Minh' }
  );
}

module.exports = { startAutoArchiveProductsJob, archiveOutOfStockProducts };
