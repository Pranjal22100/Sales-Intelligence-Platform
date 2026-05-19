const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// 1. GET /api/sales/trends - Monthly Revenue, Cumulative, and Growth
router.get('/trends', async (req, res) => {
  const { year } = req.query;
  console.log(`🔍 Trends Request - Year: ${year}`);
  try {
    let query = `
      SELECT 
        month_name,
        year,
        monthly_revenue as revenue,
        cumulative_revenue,
        mom_growth_pct
      FROM gold.report_sales_trends
      WHERE 1=1
    `;
    const params = [];
    if (year && year !== 'All') {
      params.push(year);
      query += ` AND year = $1::INT`;
    }
    query += ` ORDER BY year, month`;
    
    console.log('📝 SQL Query:', query);
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ Database Error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// 2. GET /api/sales/kpi - Total Summary Metrics with Filters
router.get('/kpi', async (req, res) => {
  const { year, category } = req.query;
  console.log(`🔍 KPI Request - Year: ${year}, Category: ${category}`);
  try {
    let query = `
      SELECT 
        SUM(f.sales_amount) as total_revenue,
        COUNT(f.order_number) as total_orders,
        ROUND(AVG(f.sales_amount), 2) as avg_order_value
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

    console.log('📝 SQL Query:', query);
    const result = await pool.query(query, params);
    res.json(result.rows[0]);
  } catch (err) {
    console.error('❌ Database Error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// 3. GET /api/sales/outliers - Script 05 (High value orders)
router.get('/outliers', async (req, res) => {
  const { year, category } = req.query;
  try {
    let query = `
      SELECT f.order_number, f.sales_amount, f.order_date
      FROM gold.fact_sales f
      LEFT JOIN gold.dim_products p ON f.product_key = p.product_key
      LEFT JOIN gold.dim_date d ON f.order_date = d.date
      WHERE f.sales_amount > (SELECT AVG(sales_amount) * 3 FROM gold.fact_sales)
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
    query += ` ORDER BY f.sales_amount DESC LIMIT 10`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;