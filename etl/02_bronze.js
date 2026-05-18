const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const db = require('./db');

const loadBronze = async () => {
  try {
    console.log('--- Starting Bronze Layer Data Load ---');

    // List of files to load: [FileName, TargetTable]
    const files = [
      ['source_crm_cust_info.csv', 'bronze.crm_cust_info'],
      ['source_crm_prd_info.csv', 'bronze.crm_prd_info'],
      ['source_crm_sales_details.csv', 'bronze.crm_sales_details'],
      ['source_erp_cust_az12.csv', 'bronze.erp_cust_az12'],
      ['source_erp_loc_a101.csv', 'bronze.erp_loc_a101'],
      ['source_erp_px_cat_g1v2.csv', 'bronze.erp_px_cat_g1v2']
    ];

    for (const [file, table] of files) {
      const filePath = path.join(__dirname, '../datasets', file);
      console.log(`Loading ${file} into ${table}...`);

      // 1. Read the CSV file
      const fileContent = fs.readFileSync(filePath, 'utf-8');

      // 2. Parse the CSV
      const records = parse(fileContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true
      });

      // 3. Clear existing data in the table
      await db.query(`TRUNCATE TABLE ${table}`);

      // 4. Insert data
      // We build a bulk insert query for efficiency
      const columns = Object.keys(records[0]).join(', ');
      
      for (const row of records) {
        const values = Object.values(row);
        const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
        await db.query(`INSERT INTO ${table} (${columns}) VALUES (${placeholders})`, values);
      }

      console.log(`✅ Loaded ${records.length} rows into ${table}.`);
    }

    console.log('--- Bronze Layer Load Complete ---');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error loading Bronze layer:', err);
    process.exit(1);
  }
};

loadBronze();