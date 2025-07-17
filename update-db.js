const { Client } = require('pg');
require('dotenv').config();

async function updateDatabase() {
  let client;
  try {
    // Connect to our database
    client = new Client({
      user: process.env.PGUSER || 'postgres',
      host: process.env.PGHOST || 'localhost',
      database: process.env.PGDATABASE || 'cardb',
      password: process.env.PGPASSWORD || 'carwash123',
      port: process.env.PGPORT || 5432,
    });

    await client.connect();
    console.log('Connected to database');

    // Create customers table
    await client.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        marketing_consent BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Created customers table');

    // Create user_customer_mapping table if not exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_customer_mapping (
        auth_user_id INTEGER PRIMARY KEY,
        customer_id INTEGER REFERENCES customers(id)
      );
    `);

    // Ensure all columns exist in bookings
    await client.query(`
      ALTER TABLE bookings
      ADD COLUMN IF NOT EXISTS customer_id INTEGER REFERENCES customers(id),
      ADD COLUMN IF NOT EXISTS vehicle_id INTEGER REFERENCES vehicles(id),
      ADD COLUMN IF NOT EXISTS user_id INTEGER,
      ADD COLUMN IF NOT EXISTS booking_date DATE,
      ADD COLUMN IF NOT EXISTS booking_time TIME,
      ADD COLUMN IF NOT EXISTS valet_type_id INTEGER REFERENCES valet_types(id),
      ADD COLUMN IF NOT EXISTS pickup_location TEXT,
      ADD COLUMN IF NOT EXISTS dropoff_location TEXT,
      ADD COLUMN IF NOT EXISTS vehicle_size VARCHAR(20);
    `);
    console.log('Updated bookings table');

    // Create vehicles table
    await client.query(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id SERIAL PRIMARY KEY,
        size VARCHAR(20) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Created vehicles table');

    // Update bookings table to reference vehicles
    await client.query(`
      ALTER TABLE bookings
      ADD COLUMN IF NOT EXISTS vehicle_id INTEGER REFERENCES vehicles(id);
    `);
    console.log('Updated bookings table with vehicle reference');

    // Migrate existing data
    await client.query(`
      -- Create customers from existing bookings
      INSERT INTO customers (name, phone, marketing_consent)
      SELECT DISTINCT COALESCE(customer_name, 'Unknown Customer'), COALESCE(phone_number, '0000000000'), marketing_consent
      FROM bookings
      WHERE customer_id IS NULL;

      -- Update bookings with customer_id
      UPDATE bookings b
      SET customer_id = c.id
      FROM customers c
      WHERE b.customer_name = c.name AND b.phone_number = c.phone
      AND b.customer_id IS NULL;

      -- Create vehicles from existing bookings
      INSERT INTO vehicles (size, description)
      SELECT DISTINCT vehicle_size, vehicle_description
      FROM bookings
      WHERE vehicle_size IS NOT NULL
      AND vehicle_id IS NULL;

      -- Update bookings with vehicle_id
      UPDATE bookings b
      SET vehicle_id = v.id
      FROM vehicles v
      WHERE b.vehicle_size = v.size
      AND b.vehicle_description = v.description
      AND b.vehicle_id IS NULL;
    `);
    console.log('Migrated existing data');

    console.log('Database update completed successfully!');
  } catch (error) {
    console.error('Error updating database:', error);
  } finally {
    if (client) {
      await client.end();
    }
  }
}

updateDatabase(); 