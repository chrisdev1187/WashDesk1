const { Pool } = require('pg');
require('dotenv').config();

// PostgreSQL connection setup
const pgPool = new Pool({
  user: process.env.PGUSER || 'postgres',
  host: process.env.PGHOST || 'localhost',
  database: process.env.PGDATABASE || 'cardb',
  password: process.env.PGPASSWORD || 'carwash123',
  port: process.env.PGPORT || 5432,
});

async function addCreatedAtColumns() {
  try {
    console.log('Attempting to add created_at column to tables...');

    // Add created_at to additional_services
    await pgPool.query(`
      ALTER TABLE additional_services
      ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;
    `);
    console.log('Added created_at to additional_services.');

    // Add created_at to tuckshop_items
    await pgPool.query(`
      ALTER TABLE tuckshop_items
      ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;
    `);
    console.log('Added created_at to tuckshop_items.');

    console.log('All necessary created_at columns ensured.');

  } catch (error) {
    console.error('Error adding created_at columns:', error);
  } finally {
    pgPool.end(); // Close PostgreSQL connection
  }
}

addCreatedAtColumns(); 