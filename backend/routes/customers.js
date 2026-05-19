const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/customers/top - Top 10 customers by revenue
router.get('/top', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT customer_name, total_revenue, revenue_rank, customer_segment 
      FROM gold.report_customers 
      WHERE revenue_rank <= 10
      ORDER BY revenue_rank ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/customers/segments - Script 10 (Count by segment)
router.get('/segments', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT customer_segment, COUNT(*) as customer_count
      FROM gold.report_customers
      GROUP BY customer_segment
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;