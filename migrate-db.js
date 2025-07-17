const { Pool } = require('pg');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

// PostgreSQL connection setup (source)
const pgPool = new Pool({
  user: process.env.PGUSER || 'postgres',
  host: process.env.PGHOST || 'localhost',
  database: process.env.PGDATABASE || 'cardb',
  password: process.env.PGPASSWORD || 'carwash123',
  port: process.env.PGPORT || 5432,
});

// SQLite connection setup (destination)
const sqliteDbPath = process.env.SQLITE_DB_PATH || path.resolve(__dirname, './database.sqlite');
const sqliteDb = new sqlite3.Database(sqliteDbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database for migration:', err.message);
  } else {
    console.log('Successfully connected to SQLite database for migration at', sqliteDbPath);
  }
});

async function migrateData() {
  try {
    console.log('Starting data migration...');

    // No need to create tables here, setup-db.js handles it.
    console.log('SQLite tables are assumed to be ensured by setup-db.js.');

    // Migrate additional_services
    const pgAdditionalServices = await pgPool.query('SELECT id, name, price, created_at FROM additional_services');
    for (const service of pgAdditionalServices.rows) {
      await new Promise((resolve, reject) => {
        sqliteDb.run('INSERT INTO additional_services (id, name, price, created_at) VALUES (?, ?, ?, ?)', 
          [service.id, service.name, service.price, service.created_at],
          function(err) {
            if (err) reject(err); else resolve();
          }
        );
      });
    }
    console.log(`Migrated ${pgAdditionalServices.rows.length} additional services.`);

    // Migrate tuckshop_items
    const pgTuckshopItems = await pgPool.query('SELECT id, name, price, created_at FROM tuckshop_items');
    for (const item of pgTuckshopItems.rows) {
      await new Promise((resolve, reject) => {
        sqliteDb.run('INSERT INTO tuckshop_items (id, name, price, created_at) VALUES (?, ?, ?, ?)', 
          [item.id, item.name, item.price, item.created_at],
          function(err) {
            if (err) reject(err); else resolve();
          }
        );
      });
    }
    console.log(`Migrated ${pgTuckshopItems.rows.length} tuckshop items.`);

    // Migrate loyalty_tiers
    const pgLoyaltyTiers = await pgPool.query('SELECT id, tier_name, min_bookings, discount_percentage, description, created_at FROM loyalty_tiers');
    for (const tier of pgLoyaltyTiers.rows) {
      await new Promise((resolve, reject) => {
        sqliteDb.run('INSERT INTO loyalty_tiers (id, tier_name, min_bookings, discount_percentage, description, created_at) VALUES (?, ?, ?, ?, ?, ?)', 
          [tier.id, tier.tier_name, tier.min_bookings, tier.discount_percentage, tier.description, tier.created_at],
          function(err) {
            if (err) reject(err); else resolve();
          }
        );
      });
    }
    console.log(`Migrated ${pgLoyaltyTiers.rows.length} loyalty tiers.`);

    // Migrate wash_types
    const pgWashTypes = await pgPool.query('SELECT id, name, small_price, medium_price, large_price, motorcycle_price, is_active, display_order FROM wash_types');
    for (const washType of pgWashTypes.rows) {
      await new Promise((resolve, reject) => {
        sqliteDb.run('INSERT INTO wash_types (id, name, small_price, medium_price, large_price, motorcycle_price, is_active, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', 
          [washType.id, washType.name, washType.small_price, washType.medium_price, washType.large_price, washType.motorcycle_price, washType.is_active, washType.display_order],
          function(err) {
            if (err) reject(err); else resolve();
          }
        );
      });
    }
    console.log(`Migrated ${pgWashTypes.rows.length} wash types.`);

    // Migrate valet_types (NEWLY ADDED MIGRATION)
    const pgValetTypes = await pgPool.query('SELECT id, name, small_price, medium_price, large_price FROM valet_types');
    for (const valetType of pgValetTypes.rows) {
      await new Promise((resolve, reject) => {
        sqliteDb.run('INSERT INTO valet_types (id, name, small_price, medium_price, large_price) VALUES (?, ?, ?, ?, ?)', 
          [valetType.id, valetType.name, valetType.small_price, valetType.medium_price, valetType.large_price],
          function(err) {
            if (err) reject(err); else resolve();
          }
        );
      });
    }
    console.log(`Migrated ${pgValetTypes.rows.length} valet types.`);

    // Migrate customers
    const pgCustomers = await pgPool.query('SELECT id, name, phone, marketing_consent, created_at FROM customers');
    for (const customer of pgCustomers.rows) {
      await new Promise((resolve, reject) => {
        sqliteDb.run('INSERT INTO customers (id, name, phone, marketing_consent, created_at) VALUES (?, ?, ?, ?, ?)', 
          [customer.id, customer.name, customer.phone, customer.marketing_consent ? 1 : 0, customer.created_at],
          function(err) {
            if (err) reject(err); else resolve();
          }
        );
      });
    }
    console.log(`Migrated ${pgCustomers.rows.length} customers.`);

    // Migrate vehicles
    const pgVehicles = await pgPool.query('SELECT id, size, description, created_at FROM vehicles');
    for (const vehicle of pgVehicles.rows) {
      await new Promise((resolve, reject) => {
        sqliteDb.run('INSERT INTO vehicles (id, size, description, created_at) VALUES (?, ?, ?, ?)', 
          [vehicle.id, vehicle.size, vehicle.description, vehicle.created_at],
          function(err) {
            if (err) reject(err); else resolve();
          }
        );
      });
    }
    console.log(`Migrated ${pgVehicles.rows.length} vehicles.`);

    // Migrate bookings (main table, with all new columns)
    const pgBookings = await pgPool.query(`
      SELECT 
        id, customer_id, vehicle_id, customer_name, phone_number, marketing_consent, wash_type_id,
        valet_type_id, vehicle_size, vehicle_description, tyre_polish, payment_method, staff_notes,
        status, total_price, queue_position, booking_type, booking_date, booking_time,
        pickup_location, dropoff_location, user_id, is_sale, created_at
      FROM bookings
    `);
    
    for (const booking of pgBookings.rows) {
      await new Promise((resolve, reject) => {
        sqliteDb.run(`
          INSERT INTO bookings (
            id, customer_id, vehicle_id, customer_name, phone_number, marketing_consent, wash_type_id,
            valet_type_id, vehicle_size, vehicle_description, tyre_polish, payment_method, staff_notes,
            status, total_price, queue_position, booking_type, booking_date, booking_time,
            pickup_location, dropoff_location, user_id, is_sale, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, 
          [
            booking.id, booking.customer_id, booking.vehicle_id, booking.customer_name, booking.phone_number, 
            booking.marketing_consent ? 1 : 0, // Convert boolean to integer
            booking.wash_type_id, booking.valet_type_id, booking.vehicle_size, booking.vehicle_description,
            booking.tyre_polish ? 1 : 0, // Convert boolean to integer
            booking.payment_method, booking.staff_notes, booking.status, booking.total_price,
            booking.queue_position, booking.booking_type, booking.booking_date, booking.booking_time,
            booking.pickup_location, booking.dropoff_location, booking.user_id,
            booking.is_sale ? 1 : 0, // Convert boolean to integer
            booking.created_at
          ],
          function(err) {
            if (err) reject(err); else resolve();
          }
        );
      });
    }
    console.log(`Migrated ${pgBookings.rows.length} bookings.`);

    // No direct migration for user_customer_mapping at this stage as it's likely managed by the app's user auth.

    console.log('Data migration complete!');

  } catch (error) {
    console.error('Error during data migration:', error);
  } finally {
    pgPool.end(); // Close PostgreSQL connection
    sqliteDb.close(); // Close SQLite connection
  }
}

migrateData(); 