const db = require('./db');

const initSchema = async () => {
  try {
    console.log('--- Initializing Database Schemas ---');
    
    // 1. Create the Layers (Schemas)
    await db.query('CREATE SCHEMA IF NOT EXISTS bronze');
    await db.query('CREATE SCHEMA IF NOT EXISTS silver');
    await db.query('CREATE SCHEMA IF NOT EXISTS gold');
    console.log('✅ Schemas (bronze, silver, gold) created.');

    // 2. Create the Bronze Tables (Raw staging area)
    // We use TEXT for most columns here because Bronze should be raw
    await db.query(`
      DROP TABLE IF EXISTS bronze.crm_cust_info;
      CREATE TABLE bronze.crm_cust_info (
        cst_id TEXT, cst_key TEXT, cst_firstname TEXT, cst_lastname TEXT,
        cst_marital_status TEXT, cst_gndr TEXT, cst_create_date TEXT
      );

      DROP TABLE IF EXISTS bronze.crm_prd_info;
      CREATE TABLE bronze.crm_prd_info (
        prd_id TEXT, prd_key TEXT, prd_nm TEXT, prd_cost TEXT,
        prd_line TEXT, prd_start_dt TEXT, prd_end_dt TEXT
      );

      DROP TABLE IF EXISTS bronze.crm_sales_details;
      CREATE TABLE bronze.crm_sales_details (
        sls_ord_num TEXT, 
        sls_prd_key TEXT, 
        sls_cust_id TEXT,
        sls_order_dt TEXT, 
        sls_ship_dt TEXT, 
        sls_due_dt TEXT,
        sls_sales TEXT, 
        sls_quantity TEXT, -- Changed from sls_qty to sls_quantity
        sls_price TEXT
      );

      DROP TABLE IF EXISTS bronze.erp_cust_az12;
      CREATE TABLE bronze.erp_cust_az12 (
        cid TEXT, bdate TEXT, gen TEXT
      );

      DROP TABLE IF EXISTS bronze.erp_loc_a101;
      CREATE TABLE bronze.erp_loc_a101 (
        cid TEXT, cntry TEXT
      );

      DROP TABLE IF EXISTS bronze.erp_px_cat_g1v2;
      CREATE TABLE bronze.erp_px_cat_g1v2 (
        id TEXT, cat TEXT, subcat TEXT, maintenance TEXT
      );
    `);

    console.log('✅ All Bronze tables created successfully.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error initializing schemas:', err);
    process.exit(1);
  }
};

initSchema();