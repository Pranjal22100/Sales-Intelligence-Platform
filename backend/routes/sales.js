const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// 1. GET /api/sales/trends - Monthly Revenue over time
router.get('/trends', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        d.month_name,
        d.year,
        SUM(f.sales_amount) as revenue
      FROM gold.fact_sales f
      LEFT JOIN gold.dim_date d ON f.order_date = d.date
      GROUP BY d.year, d.month, d.month_name
      ORDER BY d.year, d.month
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

module.exports = router;