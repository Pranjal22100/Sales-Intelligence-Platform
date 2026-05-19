// const db = require('./db');

// const loadGold = async () => {
//   try {
//     console.log('--- Starting Gold Layer (Star Schema) ---');

//     // 1. gold.dim_customers (Joining CRM and ERP location data)
//     console.log('Creating gold.dim_customers...');
//     await db.query(`
//       CREATE OR REPLACE VIEW gold.dim_customers AS
//       SELECT 
//         c.customer_id,
//         c.customer_key,
//         c.first_name || ' ' || c.last_name AS customer_name,
//         COALESCE(l.cntry, 'Unknown') AS country,
//         c.marital_status,
//         c.gender,
//         c.create_date
//       FROM silver.customers c
//       LEFT JOIN bronze.erp_loc_a101 l ON c.customer_key = l.cid
//     `);

//     // 2. gold.dim_products
//     console.log('Creating gold.dim_products...');
//     await db.query('DROP VIEW IF EXISTS gold.dim_products CASCADE');
//     await db.query(`
//       CREATE VIEW gold.dim_products AS
//       WITH sales_keys AS (
//         -- Get unique keys from sales to ensure we cover what's actually being sold
//         SELECT DISTINCT product_key FROM silver.sales
//       ),
//       all_products AS (
//         -- Combine products from catalog and any extra keys found in sales
//         SELECT product_key, product_name, cost, product_line FROM silver.products
//         UNION
//         SELECT product_key, 'Unknown Product (' || product_key || ')', 0, 'U' FROM sales_keys
//         WHERE product_key NOT IN (SELECT product_key FROM silver.products)
//       ),
//       mapping_bridge AS (
//         SELECT 
//           p.*,
//           CASE 
//             WHEN p.product_key LIKE 'BK-%' THEN 'BI'
//             WHEN p.product_key LIKE 'BI-%' THEN 'BI'
//             WHEN p.product_key LIKE 'AC-%' THEN 'AC'
//             WHEN p.product_key LIKE 'CL-%' THEN 'CL'
//             WHEN p.product_key LIKE 'CO-%' THEN 'CO'
//             ELSE SUBSTRING(p.product_key FROM 1 FOR 2)
//           END as category_code
//         FROM all_products p
//       )
//       SELECT DISTINCT ON (m.product_key)
//         m.product_key,
//         m.product_name,
//         m.cost,
//         COALESCE(cat.cat, 'Uncategorized') AS category,
//         COALESCE(cat.subcat, 'Uncategorized') AS subcategory
//       FROM mapping_bridge m
//       LEFT JOIN bronze.erp_px_cat_g1v2 cat ON 
//         m.category_code = SUBSTRING(cat.id FROM 1 FOR 2)
//     `);

//     // Diagnostic Log
//     const stats = await db.query(`
//       SELECT 
//         category, 
//         COUNT(*) as count 
//       FROM gold.dim_products 
//       GROUP BY category
//     `);
//     console.log('Data Quality Check (Categories):', stats.rows);

//     // 3. gold.fact_sales
//     console.log('Creating gold.fact_sales...');
//     await db.query(`
//       CREATE OR REPLACE VIEW gold.fact_sales AS
//       SELECT 
//         order_number,
//         product_key,
//         customer_id,
//         order_date,
//         sales_amount,
//         quantity,
//         price
//       FROM silver.sales
//     `);

//     // 4. gold.dim_date (Populating with dates for trends)
//     console.log('Creating and populating gold.dim_date...');
//     await db.query('DROP TABLE IF EXISTS gold.dim_date CASCADE');
//     await db.query(`
//       CREATE TABLE gold.dim_date AS
//       SELECT 
//         datum AS date,
//         EXTRACT(YEAR FROM datum) AS year,
//         EXTRACT(MONTH FROM datum) AS month,
//         TO_CHAR(datum, 'Month') AS month_name,
//         EXTRACT(QUARTER FROM datum) AS quarter
//       FROM (
//         SELECT generate_series(
//           '2010-01-01'::DATE, 
//           '2015-12-31'::DATE, 
//           '1 day'::INTERVAL
//         )::DATE AS datum
//       ) t
//     `);

//     // 5. gold.report_customers (Enhanced with Segmentation - Script 10)
//     console.log('Creating gold.report_customers...');
//     await db.query('DROP VIEW IF EXISTS gold.report_customers');
//     await db.query(`
//       CREATE VIEW gold.report_customers AS
//       SELECT 
//         f.customer_id,
//         COALESCE(c.customer_name, 'Unknown Customer (' || f.customer_id || ')') as customer_name,
//         COUNT(f.order_number) AS total_orders,
//         SUM(f.sales_amount) AS total_revenue,
//         MAX(f.order_date) AS last_order_date,
//         DENSE_RANK() OVER (ORDER BY SUM(f.sales_amount) DESC) as revenue_rank,
//         -- Analytical logic from Script 10: Customer Segmentation
//         CASE 
//           WHEN SUM(f.sales_amount) > 5000 THEN 'VIP'
//           WHEN SUM(f.sales_amount) BETWEEN 1000 AND 5000 THEN 'Regular'
//           ELSE 'New/Low Value'
//         END AS customer_segment
//       FROM gold.fact_sales f
//       LEFT JOIN gold.dim_customers c ON c.customer_id = f.customer_id
//       GROUP BY f.customer_id, c.customer_name
//     `);

//     // 6. gold.report_products (Enhanced)
//     console.log('Creating gold.report_products...');
//     await db.query('DROP VIEW IF EXISTS gold.report_products CASCADE');
//     await db.query(`
//       CREATE VIEW gold.report_products AS
//       SELECT 
//         COALESCE(p.product_name, f.product_key) as product_name,
//         COALESCE(p.category, 'Uncategorized') as category,
//         SUM(f.quantity) AS total_units_sold,
//         SUM(f.sales_amount) AS total_revenue,
//         DENSE_RANK() OVER (ORDER BY SUM(f.sales_amount) DESC) as product_rank
//       FROM gold.fact_sales f
//       LEFT JOIN gold.dim_products p ON f.product_key = p.product_key
//       GROUP BY p.product_name, p.category, f.product_key
//     `);

//     // 7. gold.report_sales_trends (Script 07 & 08: Growth & Cumulative)
//     console.log('Creating gold.report_sales_trends...');
//     await db.query('DROP VIEW IF EXISTS gold.report_sales_trends');
//     await db.query(`
//       CREATE VIEW gold.report_sales_trends AS
//       WITH monthly_sales AS (
//         SELECT 
//           d.year,
//           d.month,
//           d.month_name,
//           SUM(f.sales_amount) as monthly_revenue
//         FROM gold.fact_sales f
//         JOIN gold.dim_date d ON f.order_date = d.date
//         GROUP BY d.year, d.month, d.month_name
//       )
//       SELECT 
//         *,
//         -- Script 08: Cumulative Revenue (Running Total)
//         SUM(monthly_revenue) OVER (ORDER BY year, month) as cumulative_revenue,
//         -- Script 07: Month-over-Month Growth
//         LAG(monthly_revenue) OVER (ORDER BY year, month) as prev_month_revenue,
//         ROUND(((monthly_revenue - LAG(monthly_revenue) OVER (ORDER BY year, month)) / LAG(monthly_revenue) OVER (ORDER BY year, month)) * 100, 2) as mom_growth_pct
//       FROM monthly_sales
//     `);

//     console.log('✅ Gold layer (Advanced Reports) created successfully.');
//     process.exit(0);
//   } catch (err) {
//     console.error('❌ Error creating Gold layer:', err);
//     process.exit(1);
//   }
// };

// loadGold();

const db = require('./db');

const loadGold = async () => {
  try {
    console.log('--- Starting Gold Layer (Star Schema) ---');

    // 1. gold.dim_customers (Joining CRM and ERP location data)
    console.log('Creating gold.dim_customers...');
    await db.query(`
      CREATE OR REPLACE VIEW gold.dim_customers AS
      SELECT 
        c.customer_id,
        c.customer_key,
        c.first_name || ' ' || c.last_name AS customer_name,
        COALESCE(l.cntry, 'Unknown') AS country,
        c.marital_status,
        c.gender,
        c.create_date
      FROM silver.customers c
      LEFT JOIN bronze.erp_loc_a101 l ON c.customer_key = l.cid
    `);

    // 2. gold.dim_products
    console.log('Creating gold.dim_products...');
    await db.query('DROP VIEW IF EXISTS gold.dim_products CASCADE');
    await db.query(`
      CREATE VIEW gold.dim_products AS
      WITH sales_keys AS (
        -- Get unique keys from sales to ensure we cover what's actually being sold
        SELECT DISTINCT product_key FROM silver.sales
      ),
      all_products AS (
        -- Combine products from catalog and any extra keys found in sales
        SELECT product_key, product_name, cost, product_line FROM silver.products
        UNION
        SELECT 
          product_key, 
          CASE 
            WHEN product_key LIKE 'HL-%' THEN 'Helmet (' || product_key || ')'
            WHEN product_key LIKE 'BK-%' THEN 'Bike (' || product_key || ')'
            ELSE 'Product (' || product_key || ')'
          END as product_name,
          0 as cost, 
          'U' as product_line 
        FROM sales_keys
        WHERE product_key NOT IN (SELECT product_key FROM silver.products)
      ),
      mapping_bridge AS (
        SELECT 
          p.*,
          CASE 
            WHEN p.product_key LIKE 'BK-%' THEN 'BI'
            WHEN p.product_key LIKE 'BI-%' THEN 'BI'
            WHEN p.product_key LIKE 'AC-%' THEN 'AC'
            WHEN p.product_key LIKE 'HL-%' THEN 'AC' -- Map Helmets to Accessories
            WHEN p.product_key LIKE 'CL-%' THEN 'CL'
            WHEN p.product_key LIKE 'CO-%' THEN 'CO'
            ELSE SUBSTRING(p.product_key FROM 1 FOR 2)
          END as category_code
        FROM all_products p
      )
      SELECT DISTINCT ON (m.product_key)
        m.product_key,
        m.product_name,
        m.cost,
        COALESCE(cat.cat, 'Uncategorized') AS category,
        COALESCE(cat.subcat, 'Uncategorized') AS subcategory
      FROM mapping_bridge m
      LEFT JOIN bronze.erp_px_cat_g1v2 cat ON 
        m.category_code = SUBSTRING(cat.id FROM 1 FOR 2)
    `);

    // Diagnostic Log
    const stats = await db.query(`
      SELECT 
        category, 
        COUNT(*) as count 
      FROM gold.dim_products 
      GROUP BY category
    `);
    console.log('Data Quality Check (Categories):', stats.rows);

    // 3. gold.fact_sales
    console.log('Creating gold.fact_sales...');
    await db.query(`
      CREATE OR REPLACE VIEW gold.fact_sales AS
      SELECT 
        order_number,
        product_key,
        customer_id,
        order_date,
        sales_amount,
        quantity,
        price
      FROM silver.sales
    `);

    // 4. gold.dim_date (Populating with dates for trends)
    console.log('Creating and populating gold.dim_date...');
    await db.query('DROP TABLE IF EXISTS gold.dim_date CASCADE');
    await db.query(`
      CREATE TABLE gold.dim_date AS
      SELECT 
        datum AS date,
        EXTRACT(YEAR FROM datum) AS year,
        EXTRACT(MONTH FROM datum) AS month,
        TO_CHAR(datum, 'Month') AS month_name,
        EXTRACT(QUARTER FROM datum) AS quarter
      FROM (
        SELECT generate_series(
          '2010-01-01'::DATE, 
          '2015-12-31'::DATE, 
          '1 day'::INTERVAL
        )::DATE AS datum
      ) t
    `);

    // 5. gold.report_customers (Enhanced with Segmentation - Script 10)
    console.log('Creating gold.report_customers...');
    await db.query('DROP VIEW IF EXISTS gold.report_customers');
    await db.query(`
      CREATE VIEW gold.report_customers AS
      SELECT 
        f.customer_id,
        COALESCE(c.customer_name, 'Unknown Customer (' || f.customer_id || ')') as customer_name,
        COUNT(f.order_number) AS total_orders,
        SUM(f.sales_amount) AS total_revenue,
        MAX(f.order_date) AS last_order_date,
        DENSE_RANK() OVER (ORDER BY SUM(f.sales_amount) DESC) as revenue_rank,
        -- Analytical logic from Script 10: Customer Segmentation
        CASE 
          WHEN SUM(f.sales_amount) > 5000 THEN 'VIP'
          WHEN SUM(f.sales_amount) BETWEEN 1000 AND 5000 THEN 'Regular'
          ELSE 'New/Low Value'
        END AS customer_segment
      FROM gold.fact_sales f
      LEFT JOIN gold.dim_customers c ON c.customer_id = f.customer_id
      GROUP BY f.customer_id, c.customer_name
    `);

    // 6. gold.report_products (Enhanced)
    console.log('Creating gold.report_products...');
    await db.query('DROP VIEW IF EXISTS gold.report_products CASCADE');
    await db.query(`
      CREATE VIEW gold.report_products AS
      SELECT 
        COALESCE(p.product_name, f.product_key) as product_name,
        COALESCE(p.category, 'Uncategorized') as category,
        SUM(f.quantity) AS total_units_sold,
        SUM(f.sales_amount) AS total_revenue,
        DENSE_RANK() OVER (ORDER BY SUM(f.sales_amount) DESC) as product_rank
      FROM gold.fact_sales f
      LEFT JOIN gold.dim_products p ON f.product_key = p.product_key
      GROUP BY p.product_name, p.category, f.product_key
    `);

    // 7. gold.report_sales_trends (Script 07 & 08: Growth & Cumulative)
    console.log('Creating gold.report_sales_trends...');
    await db.query('DROP VIEW IF EXISTS gold.report_sales_trends');
    await db.query(`
      CREATE VIEW gold.report_sales_trends AS
      WITH monthly_sales AS (
        SELECT 
          d.year,
          d.month,
          d.month_name,
          SUM(f.sales_amount) as monthly_revenue
        FROM gold.fact_sales f
        JOIN gold.dim_date d ON f.order_date = d.date
        GROUP BY d.year, d.month, d.month_name
      )
      SELECT 
        *,
        -- Script 08: Cumulative Revenue (Running Total)
        SUM(monthly_revenue) OVER (ORDER BY year, month) as cumulative_revenue,
        -- Script 07: Month-over-Month Growth
        LAG(monthly_revenue) OVER (ORDER BY year, month) as prev_month_revenue,
        ROUND(((monthly_revenue - LAG(monthly_revenue) OVER (ORDER BY year, month)) / LAG(monthly_revenue) OVER (ORDER BY year, month)) * 100, 2) as mom_growth_pct
      FROM monthly_sales
    `);

    console.log('✅ Gold layer (Advanced Reports) created successfully.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating Gold layer:', err);
    process.exit(1);
  }
};

loadGold();