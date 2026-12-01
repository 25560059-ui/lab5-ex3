# Lab 5 - Exercise 3: Scheduled Background Jobs with node-cron

## Setup

1. Copy `.env.example` to `.env` and set `MONGO_URI`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Seed sample categories and products:
   ```bash
   npm run seed
   ```
4. Start the server (single process):
   ```bash
   npm start
   ```

## Scheduled Jobs

- **`jobs/dailyInventoryReport.js`**:
  - Uses MongoDB Aggregation (`$group` by `categoryId`, `$lookup` `categories`, `$project`, `$sort`) to print a per-category inventory table (`totalProducts`, `totalQuantity`, `stockValue`, `category`).
  - Runs every minute (`* * * * *`) when `CRON_TEST_MODE=true` (default) and at midnight (`0 0 * * *`) when `CRON_TEST_MODE=false`.
- **`jobs/autoArchiveProducts.js`**:
  - Archives products (`status: 'archived'`) where `status !== 'archived'`, `quantity === 0`, and `updatedAt` is older than the inactivity window.
  - Runs every minute with a 2-minute window when `CRON_TEST_MODE=true` (for in-class testing), and every hour (`0 * * * *`) with a 24-hour window when `CRON_TEST_MODE=false`.
  - Logs `[CRON] Auto-archive: <N> product(s) archived` on every run.
  - Wrapped in its own `try/catch` so failures in one job never stop the other.

## Testing Auto-Archive in Class

1. Start the server (`npm start`) with `CRON_TEST_MODE=true`.
2. Update any product's quantity to `0`:
   ```bash
   curl -X PUT http://localhost:5000/api/v1/products/<PRODUCT_ID> \
     -H "Content-Type: application/json" \
     -d '{"quantity": 0}'
   ```
3. Wait ~2 minutes and observe the console output:
   ```
   [CRON] Auto-archive: 1 product(s) archived
   ```
