const db = require('./db');

const loadSilver = async () => {
  try {
    console.log('--- Starting Silver Layer Transformation ---');

    // 1. Silver Customers
    console.log('Transforming silver.customers...');
    await db.query('DROP TABLE IF EXISTS silver.customers');
    await db.query(`
      CREATE TABLE silver.customers AS
      SELECT 
        NULLIF(cst_id, '')::INT AS customer_id,
        cst_key AS customer_key,
        TRIM(cst_firstname) AS first_name,
        TRIM(cst_lastname) AS last_name,
        CASE 
          WHEN UPPER(TRIM(cst_marital_status)) = 'S' THEN 'Single'
          WHEN UPPER(TRIM(cst_marital_status)) = 'M' THEN 'Married'
          ELSE 'Unknown'
        END AS marital_status,
        CASE 
          WHEN UPPER(TRIM(cst_gndr)) = 'F' THEN 'Female'
          WHEN UPPER(TRIM(cst_gndr)) = 'M' THEN 'Male'
          ELSE 'Unknown'
        END AS gender,
        CASE 
            WHEN LENGTH(NULLIF(cst_create_date, '')) = 10 THEN cst_create_date::DATE 
            ELSE NULL 
        END AS create_date
      FROM bronze.crm_cust_info
      WHERE NULLIF(cst_id, '') IS NOT NULL
    `);

    // 2. Silver Products
    console.log('Transforming silver.products...');
    await db.query('DROP TABLE IF EXISTS silver.products');
    await db.query(`
      CREATE TABLE silver.products AS
      SELECT 
        NULLIF(prd_id, '')::INT AS product_id,
        prd_key AS product_key,
        prd_nm AS product_name,
        COALESCE(NULLIF(prd_cost, '')::DECIMAL(10,2), 0) AS cost,
        prd_line AS product_line,
        CASE WHEN LENGTH(NULLIF(prd_start_dt, '')) >= 10 THEN prd_start_dt::TIMESTAMP ELSE NULL END AS start_date,
        CASE WHEN LENGTH(NULLIF(prd_end_dt, '')) >= 10 THEN prd_end_dt::TIMESTAMP ELSE NULL END AS end_date
      FROM bronze.crm_prd_info
      WHERE NULLIF(prd_id, '') IS NOT NULL
    `);

    // 3. Silver Sales
    console.log('Transforming silver.sales...');
    await db.query('DROP TABLE IF EXISTS silver.sales');
    await db.query(`
      CREATE TABLE silver.sales AS
      SELECT 
        sls_ord_num AS order_number,
        sls_prd_key AS product_key,
        NULLIF(sls_cust_id, '')::INT AS customer_id,
        -- Robust Date Parsing: Only parse if exactly 8 characters
        CASE WHEN LENGTH(TRIM(sls_order_dt)) = 8 THEN TO_DATE(sls_order_dt, 'YYYYMMDD') ELSE NULL END AS order_date,
        CASE WHEN LENGTH(TRIM(sls_ship_dt)) = 8 THEN TO_DATE(sls_ship_dt, 'YYYYMMDD') ELSE NULL END AS ship_date,
        CASE WHEN LENGTH(TRIM(sls_due_dt)) = 8 THEN TO_DATE(sls_due_dt, 'YYYYMMDD') ELSE NULL END AS due_date,
        COALESCE(NULLIF(sls_sales, '')::DECIMAL(10,2), 0) AS sales_amount,
        COALESCE(NULLIF(sls_quantity, '')::INT, 0) AS quantity,
        COALESCE(NULLIF(sls_price, '')::DECIMAL(10,2), 0) AS price
      FROM bronze.crm_sales_details
      WHERE sls_ord_num != '' 
        AND LENGTH(TRIM(sls_order_dt)) = 8
    `);

    console.log('✅ Silver layer transformations complete.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during Silver transformation:', err);
    process.exit(1);
  }
};

loadSilver();