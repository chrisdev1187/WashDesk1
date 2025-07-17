const { Pool } = require('pg');
require('dotenv').config();

// Database configuration
const pool = new Pool({
  user: process.env.PGUSER || 'postgres',
  host: process.env.PGHOST || 'localhost',
  database: process.env.PGDATABASE || 'cardb',
  password: process.env.PGPASSWORD || 'carwash123',
  port: process.env.PGPORT || 5432,
});

async function updateDatabase() {
  let client;
  
  try {
    client = await pool.connect();
    console.log('Connected to the database');
    
    // Start a transaction
    await client.query('BEGIN');

    // 1. Add is_sale column to bookings table if it doesn't exist
    console.log('Checking for is_sale column in bookings table...');
    const checkIsSaleColumn = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'bookings' AND column_name = 'is_sale'
    `);
    
    if (checkIsSaleColumn.rows.length === 0) {
      console.log('Adding is_sale column to bookings table...');
      await client.query(`
        ALTER TABLE bookings 
        ADD COLUMN is_sale BOOLEAN DEFAULT FALSE
      `);
      console.log('is_sale column added successfully!');
    } else {
      console.log('is_sale column already exists in bookings table.');
    }

    // 2. Update queue query to support is_sale field
    console.log('Checking for any existing bookings without is_sale values...');
    const updateExistingBookings = await client.query(`
      UPDATE bookings 
      SET is_sale = FALSE 
      WHERE is_sale IS NULL
    `);
    console.log(`Updated ${updateExistingBookings.rowCount} existing bookings to set is_sale = FALSE`);

    // 3. Ensure wash_type_id can be NULL for sales
    console.log('Checking wash_type_id constraint in bookings table...');
    const checkWashTypeConstraint = await client.query(`
      SELECT column_name, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'bookings' AND column_name = 'wash_type_id'
    `);
    
    if (checkWashTypeConstraint.rows.length > 0 && checkWashTypeConstraint.rows[0].is_nullable === 'NO') {
      console.log('Modifying wash_type_id to allow NULL values...');
      
      // First drop any foreign key constraints
      const fkConstraints = await client.query(`
        SELECT constraint_name
        FROM information_schema.table_constraints
        WHERE table_name = 'bookings' 
        AND constraint_type = 'FOREIGN KEY'
        AND constraint_name LIKE '%wash_type%'
      `);
      
      for (const constraint of fkConstraints.rows) {
        await client.query(`
          ALTER TABLE bookings 
          DROP CONSTRAINT ${constraint.constraint_name}
        `);
        console.log(`Dropped constraint: ${constraint.constraint_name}`);
      }
      
      // Then alter the column to allow NULL
      await client.query(`
        ALTER TABLE bookings 
        ALTER COLUMN wash_type_id DROP NOT NULL
      `);
      
      // Recreate foreign key constraint
      await client.query(`
        ALTER TABLE bookings
        ADD CONSTRAINT bookings_wash_type_id_fkey
        FOREIGN KEY (wash_type_id) 
        REFERENCES wash_types(id)
      `);
      
      console.log('Modified wash_type_id to allow NULL values.');
    } else {
      console.log('wash_type_id already allows NULL values.');
    }

    // 4. Ensure vehicle columns can be NULL
    console.log('Checking vehicle columns constraints in bookings table...');
    const vehicleColumns = ['vehicle_size', 'vehicle_description'];
    
    for (const column of vehicleColumns) {
      const checkConstraint = await client.query(`
        SELECT column_name, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'bookings' AND column_name = $1
      `, [column]);
      
      if (checkConstraint.rows.length > 0 && checkConstraint.rows[0].is_nullable === 'NO') {
        console.log(`Modifying ${column} to allow NULL values...`);
        await client.query(`
          ALTER TABLE bookings 
          ALTER COLUMN ${column} DROP NOT NULL
        `);
        console.log(`Modified ${column} to allow NULL values.`);
      } else {
        console.log(`${column} already allows NULL values.`);
      }
    }

    // Commit the transaction
    await client.query('COMMIT');
    console.log('Database update completed successfully!');
    
  } catch (error) {
    // Rollback in case of error
    if (client) await client.query('ROLLBACK');
    console.error('Error updating database:', error);
    throw error;
  } finally {
    // Release the client
    if (client) client.release();
    await pool.end();
  }
}

// Run the update
updateDatabase().catch(err => {
  console.error('Database update failed:', err);
  process.exit(1);
}); 