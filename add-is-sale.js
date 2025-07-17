const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'cardb',
  password: 'carwash123',
  port: 5432,
});

async function addIsSaleColumn() {
  const client = await pool.connect();
  
  try {
    // Check if the column already exists
    const checkResult = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'bookings' AND column_name = 'is_sale'
    `);
    
    if (checkResult.rows.length === 0) {
      console.log('Adding is_sale column to bookings table...');
      
      // Add the column
      await client.query(`
        ALTER TABLE bookings 
        ADD COLUMN is_sale BOOLEAN DEFAULT FALSE
      `);
      
      console.log('Column added successfully!');
    } else {
      console.log('is_sale column already exists in bookings table.');
    }
  } catch (error) {
    console.error('Error adding column:', error);
  } finally {
    client.release();
    pool.end();
  }
}

addIsSaleColumn(); 