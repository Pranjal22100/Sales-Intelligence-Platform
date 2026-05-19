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
      JOIN gold.dim_products p ON f.product_key = p.product_key
      LEFT JOIN gold.dim_date d ON f.order_date = d.date
      WHERE 1=1
    `;
    const params = [];
    if (year && year !== 'All') {
      params.push(year);
      query += ` AND d.year = $${params.length}::INT`;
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

// GET /api/products/list - Detailed product list for drill-down
router.get('/list', async (req, res) => {
  const { category, year } = req.query;
  try {
    let query = `
      SELECT 
        p.product_name, 
        SUM(f.quantity) as total_units_sold, 
        SUM(f.sales_amount) as total_revenue
      FROM gold.fact_sales f
      LEFT JOIN gold.dim_products p ON f.product_key = p.product_key
      LEFT JOIN gold.dim_date d ON f.order_date = d.date
      WHERE 1=1
    `;
    const params = [];
    if (category && category !== 'All') {
      params.push(category);
      query += ` AND p.category = $${params.length}`;
    }
    if (year && year !== 'All') {
      params.push(year);
      query += ` AND d.year = $${params.length}::INT`;
    }
    query += ` GROUP BY p.product_name ORDER BY total_revenue DESC LIMIT 50`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;