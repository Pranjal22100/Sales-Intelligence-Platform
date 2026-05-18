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
    await db.query(`
      CREATE OR REPLACE VIEW gold.dim_products AS
      SELECT 
        p.product_id,
        p.product_key,
        p.product_name,
        p.product_line,
        p.cost,
        cat.cat AS category,
        cat.subcat AS subcategory
      FROM silver.products p
      LEFT JOIN bronze.erp_px_cat_g1v2 cat ON p.product_key = cat.id
    `);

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
    await db.query('DROP TABLE IF EXISTS gold.dim_date');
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

    // 5. gold.report_customers (For the Top Customers table)
    console.log('Creating gold.report_customers...');
    await db.query('DROP VIEW IF EXISTS gold.report_customers'); // Fix for the "cannot change name" error
    await db.query(`
      CREATE VIEW gold.report_customers AS
      SELECT 
        f.customer_id,
        COALESCE(c.customer_name, 'Unknown Customer (' || f.customer_id || ')') as customer_name,
        COUNT(f.order_number) AS total_orders,
        SUM(f.sales_amount) AS total_revenue,
        MAX(f.order_date) AS last_order_date,
        -- Analytical logic from scripts/09_performance_analysis.sql:
        DENSE_RANK() OVER (ORDER BY SUM(f.sales_amount) DESC) as revenue_rank
      FROM gold.fact_sales f
      LEFT JOIN gold.dim_customers c ON c.customer_id = f.customer_id
      GROUP BY f.customer_id, c.customer_name
    `);

    // 6. gold.report_products (For the Product performance chart)
    console.log('Creating gold.report_products...');
    await db.query('DROP VIEW IF EXISTS gold.report_products');
    await db.query(`
      CREATE VIEW gold.report_products AS
      SELECT 
        COALESCE(p.product_name, f.product_key) as product_name,
        COALESCE(p.category, 'Uncategorized') as category,
        SUM(f.quantity) AS total_units_sold,
        SUM(f.sales_amount) AS total_revenue,
        -- Logic from 09_performance_analysis.sql
        DENSE_RANK() OVER (ORDER BY SUM(f.sales_amount) DESC) as product_rank,
        -- Logic from 11_part_to_whole_analysis.sql (Revenue % within its category)
        ROUND((SUM(f.sales_amount) / SUM(SUM(f.sales_amount)) OVER (PARTITION BY p.category)) * 100, 2) as pct_of_category_revenue
      FROM gold.fact_sales f
      LEFT JOIN gold.dim_products p ON p.product_key = f.product_key
      GROUP BY p.product_name, p.category, f.product_key
    `);

    console.log('✅ Gold layer (Views & Reports) created successfully.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating Gold layer:', err);
    process.exit(1);
  }
};

loadGold();