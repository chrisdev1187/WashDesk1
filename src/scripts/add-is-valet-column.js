const { pool } = require('../lib/db');

async function main() {
  const client = await pool.connect();
  
  try {
    console.log('Starting database update for valet bookings...');
    
    // Begin transaction
    await client.query('BEGIN');
    
    // Check if the is_valet column already exists
    const checkColumnQuery = `
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'bookings' 
        AND column_name = 'is_valet';
    `;
    
    const columnCheck = await client.query(checkColumnQuery);
    
    if (columnCheck.rows.length === 0) {
      console.log('Adding is_valet column to bookings table...');
      
      // Add the is_valet column
      await client.query(`
        ALTER TABLE bookings 
        ADD COLUMN is_valet BOOLEAN DEFAULT false;
      `);
      
      console.log('Column added successfully');
      
      // Update existing valet bookings
      console.log('Updating existing valet bookings...');
      
      const updateQuery = `
        UPDATE bookings 
        SET is_valet = true 
        WHERE booking_type = 'valet' 
           OR valet_type_id IS NOT NULL;
      `;
      
      const updateResult = await client.query(updateQuery);
      console.log(`Updated ${updateResult.rowCount} valet bookings`);
    } else {
      console.log('is_valet column already exists, skipping');
    }
    
    // Commit transaction
    await client.query('COMMIT');
    console.log('Database update completed successfully');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error updating database:', error);
    process.exit(1);
  } finally {
    client.release();
    process.exit(0);
  }
}

main(); 