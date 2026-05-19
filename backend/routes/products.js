const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/products/performance - Sales by Category with Filters
router.get('/performance', async (req, res) => {
  const { year, category } = req.query;
  try {
    let query = `
      SELECT 
        p.category, 
        SUM(f.sales_amount) as revenue
      FROM gold.fact_sales f
      LEFT JOIN gold.dim_products p ON f.product_key = p.product_key
      LEFT JOIN gold.dim_date d ON f.order_date = d.date
      WHERE 1=1
    `;
    const params = [];
    if (year && year !== 'All') {
      params.push(year);
      query += ` AND d.year = $1::INT`;
    }
    if (category && category !== 'All') {
      params.push(category);
      query += ` AND p.category = $${params.length}`;
    }
    query += ` GROUP BY p.category`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Detailed product list for drill-down
router.get('/list', async (req, res) => {
  const { category } = req.query;
  try {
    let query = `
      SELECT product_name, total_units_sold, total_revenue, pct_of_category_revenue
      FROM gold.report_products
      WHERE 1=1
    `;
    const params = [];
    if (category && category !== 'All') {
      params.push(category);
      query += ` AND category = $1`;
    }
    query += ` ORDER BY total_revenue DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;