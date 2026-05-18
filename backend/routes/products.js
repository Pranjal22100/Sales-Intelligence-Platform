const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/products/performance - Sales by Category
router.get('/performance', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT category, SUM(total_revenue) as revenue
      FROM gold.report_products
      GROUP BY category
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;