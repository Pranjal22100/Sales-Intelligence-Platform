const { Pool } = require('pg');
const path = require('path');
// This ensures we find the .env file in the root directory correctly
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is not defined in .env file');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

module.exports = pool;