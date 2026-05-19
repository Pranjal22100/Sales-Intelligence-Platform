const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// 1. GET /api/sales/trends - Monthly Revenue, Cumulative, and Growth
router.get('/trends', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        month_name,
        year,
        monthly_revenue as revenue,
        cumulative_revenue,
        mom_growth_pct
      FROM gold.report_sales_trends
      ORDER BY year, month
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// 2. GET /api/sales/kpi - Total Summary Metrics
router.get('/kpi', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        SUM(sales_amount) as total_revenue,
        COUNT(order_number) as total_orders,
        ROUND(AVG(sales_amount), 2) as avg_order_value
      FROM gold.fact_sales
    `);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// 3. GET /api/sales/outliers - Script 05 (High value orders)
router.get('/outliers', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT order_number, sales_amount, order_date
      FROM gold.fact_sales
      WHERE sales_amount > (SELECT AVG(sales_amount) * 3 FROM gold.fact_sales)
      ORDER BY sales_amount DESC
      LIMIT 10
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;