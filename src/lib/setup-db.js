const { query, run } = require('./db'); // Import query and run from our new db.js
const path = require('path');
require('dotenv').config();

const dbPath = process.env.SQLITE_DB_PATH || path.resolve(process.cwd(), 'database.sqlite'); // Define dbPath here

async function setupDatabase() {
  try {
    // Drop existing tables to ensure a clean slate for recreation and initial data insertion
    await run('DROP TABLE IF EXISTS booking_items');
    console.log('Table booking_items dropped if existed.');
    await run('DROP TABLE IF EXISTS bookings');
    console.log('Table bookings dropped if existed.');
    await run('DROP TABLE IF EXISTS vehicles');
    await run('DROP TABLE IF EXISTS wash_type_vehicle_prices');
    await run('DROP TABLE IF EXISTS valet_service_vehicle_prices');
    await run('DROP TABLE IF EXISTS clients');
    await run('DROP TABLE IF EXISTS wash_types');
    await run('DROP TABLE IF EXISTS additional_services');
    await run('DROP TABLE IF EXISTS tuckshop_items');
    await run('DROP TABLE IF EXISTS valet_services');
    await run('DROP TABLE IF EXISTS vehicle_sizes');
    await run('DROP TABLE IF EXISTS loyalty_tiers');
    await run('DROP TABLE IF EXISTS company_settings');
    // Old tables to drop if they exist from previous schema
    await run('DROP TABLE IF EXISTS user_customer_mapping');
    await run('DROP TABLE IF EXISTS customers');
    await run('DROP TABLE IF EXISTS all_bookings');
    await run('DROP TABLE IF EXISTS booking_additional_services');
    await run('DROP TABLE IF EXISTS booking_tuckshop_items');
    await run('DROP TABLE IF EXISTS valet_types');

    // Enforce foreign key constraints
    await run('PRAGMA foreign_keys = ON;');

    // Migration: Add booking_count to clients if missing (for existing DBs)
    try {
      const clientCols = await query("PRAGMA table_info(clients)");
      if (clientCols && clientCols.rows && !clientCols.rows.some(col => col.name === "booking_count")) {
        await run("ALTER TABLE clients ADD COLUMN booking_count INTEGER DEFAULT 0");
        console.log("Added missing booking_count column to clients table.");
      }
    } catch (e) {
      // Table might not exist yet, ignore
    }

    // Create clients table
    await run(`
      CREATE TABLE IF NOT EXISTS clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE,
        phone_number TEXT UNIQUE,
        washes_completed_for_loyalty INTEGER DEFAULT 0,
        marketing_consent INTEGER DEFAULT 0,
        booking_count INTEGER DEFAULT 0,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create vehicle_sizes table
    await run(`
      CREATE TABLE IF NOT EXISTS vehicle_sizes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert initial vehicle sizes
    console.log("Inserting/Updating Vehicle Sizes...");
    const initialVehicleSizes = [
      { name: 'Small', description: 'Compact cars, hatchbacks' },
      { name: 'Medium', description: 'Sedans, small SUVs' },
      { name: 'Large', description: 'Large SUVs, trucks, vans' },
      { name: 'Motorcycle', description: 'Motorcycles' },
    ];
    for (const size of initialVehicleSizes) {
      await run(`INSERT INTO vehicle_sizes (name, description) VALUES (?, ?)`, [size.name, size.description]);
    }

    // Create vehicles table
    await run(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id INTEGER,
        vehicle_size_id INTEGER,
        description TEXT,
        license_plate TEXT UNIQUE,
        make TEXT,
        model TEXT,
        color TEXT,
        year INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES clients(id),
        FOREIGN KEY (vehicle_size_id) REFERENCES vehicle_sizes(id)
      )
    `);

    // Create wash_types table
    await run(`
      CREATE TABLE IF NOT EXISTS wash_types (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        display_order INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create wash_type_vehicle_prices table
    await run(`
      CREATE TABLE IF NOT EXISTS wash_type_vehicle_prices (
        wash_type_id INTEGER NOT NULL,
        vehicle_size_id INTEGER NOT NULL,
        price REAL NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (wash_type_id, vehicle_size_id),
        FOREIGN KEY (wash_type_id) REFERENCES wash_types(id) ON DELETE CASCADE,
        FOREIGN KEY (vehicle_size_id) REFERENCES vehicle_sizes(id) ON DELETE CASCADE
      )
    `);

    // Insert initial wash types and prices
    console.log("Inserting/Updating Wash Types and Prices...");
    const initialWashTypes = [
      { name: 'Basic Wash', display_order: 1 },
      { name: 'Deluxe Wash', display_order: 2 },
      { name: 'Premium Wash', display_order: 3 },
    ];
    for (const washType of initialWashTypes) {
      await run(`INSERT OR REPLACE INTO wash_types (id, name, display_order) VALUES ((SELECT id FROM wash_types WHERE name = ?), ?, ?)`, [washType.name, washType.name, washType.display_order]);
    }

    const basicWash = await query('SELECT id FROM wash_types WHERE name = \'Basic Wash\'');
    const deluxeWash = await query('SELECT id FROM wash_types WHERE name = \'Deluxe Wash\'');
    const premiumWash = await query('SELECT id FROM wash_types WHERE name = \'Premium Wash\'');

    const smallSize = await query('SELECT id FROM vehicle_sizes WHERE name = \'Small\'');
    const mediumSize = await query('SELECT id FROM vehicle_sizes WHERE name = \'Medium\'');
    const largeSize = await query('SELECT id FROM vehicle_sizes WHERE name = \'Large\'');
    const motorcycleSize = await query('SELECT id FROM vehicle_sizes WHERE name = \'Motorcycle\'');

    const washTypePrices = [
      { washType: basicWash, size: smallSize, price: 10.00 },
      { washType: basicWash, size: mediumSize, price: 12.00 },
      { washType: basicWash, size: largeSize, price: 15.00 },
      { washType: basicWash, size: motorcycleSize, price: 8.00 },
      { washType: deluxeWash, size: smallSize, price: 15.00 },
      { washType: deluxeWash, size: mediumSize, price: 18.00 },
      { washType: deluxeWash, size: largeSize, price: 22.00 },
      { washType: deluxeWash, size: motorcycleSize, price: 12.00 },
      { washType: premiumWash, size: smallSize, price: 20.00 },
      { washType: premiumWash, size: mediumSize, price: 25.00 },
      { washType: premiumWash, size: largeSize, price: 30.00 },
      { washType: premiumWash, size: motorcycleSize, price: 15.00 },
    ];

    for (const item of washTypePrices) {
      if (item.washType.rows.length > 0 && item.size.rows.length > 0) {
        await run(`INSERT OR REPLACE INTO wash_type_vehicle_prices (wash_type_id, vehicle_size_id, price) VALUES (?, ?, ?)`, [item.washType.rows[0].id, item.size.rows[0].id, item.price]);
      }
    }

    // Create additional_services table
    await run(`
      CREATE TABLE IF NOT EXISTS additional_services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert initial additional services
    console.log("Inserting/Updating Additional Services...");
    const initialAdditionalServices = [
      { name: 'Tyre Polish', price: 5.00 },
      { name: 'Interior Vacuum', price: 7.50 },
      { name: 'Dashboard Shine', price: 6.00 },
    ];
    for (const service of initialAdditionalServices) {
      await run(`INSERT OR REPLACE INTO additional_services (id, name, price) VALUES ((SELECT id FROM additional_services WHERE name = ?), ?, ?)`, [service.name, service.name, service.price]);
    }

    // Create tuckshop_items table
    await run(`
      CREATE TABLE IF NOT EXISTS tuckshop_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert initial tuckshop items
    console.log("Inserting/Updating Tuckshop Items...");
    const initialTuckshopItems = [
      { name: 'Water Bottle', price: 1.50 },
      { name: 'Snack Bar', price: 2.00 },
      { name: 'Soft Drink', price: 2.50 },
    ];
    for (const item of initialTuckshopItems) {
      await run(`INSERT OR REPLACE INTO tuckshop_items (id, name, price) VALUES ((SELECT id FROM tuckshop_items WHERE name = ?), ?, ?)`, [item.name, item.name, item.price]);
    }

    // Create valet_services table
    await run(`
      CREATE TABLE IF NOT EXISTS valet_services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create valet_service_vehicle_prices table
    await run(`
      CREATE TABLE IF NOT EXISTS valet_service_vehicle_prices (
        valet_service_id INTEGER NOT NULL,
        vehicle_size_id INTEGER NOT NULL,
        price REAL NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (valet_service_id, vehicle_size_id),
        FOREIGN KEY (valet_service_id) REFERENCES valet_services(id) ON DELETE CASCADE,
        FOREIGN KEY (vehicle_size_id) REFERENCES vehicle_sizes(id) ON DELETE CASCADE
      )
    `);

    // Insert initial valet services and prices
    console.log("Inserting/Updating Valet Services and Prices...");
    const initialValetServices = [
      { name: 'Standard Valet' },
      { name: 'Premium Valet' },
    ];
    for (const valetService of initialValetServices) {
      await run(`INSERT OR REPLACE INTO valet_services (id, name) VALUES ((SELECT id FROM valet_services WHERE name = ?), ?)`, [valetService.name, valetService.name]);
    }

    const standardValet = await query('SELECT id FROM valet_services WHERE name = \'Standard Valet\'');
    const premiumValet = await query('SELECT id FROM valet_services WHERE name = \'Premium Valet\'');

    // Ensure vehicle sizes are fetched correctly for valet service price insertion
    const valetSmallSize = await query('SELECT id FROM vehicle_sizes WHERE name = \'Small\'');
    const valetMediumSize = await query('SELECT id FROM vehicle_sizes WHERE name = \'Medium\'');
    const valetLargeSize = await query('SELECT id FROM vehicle_sizes WHERE name = \'Large\'');
    const valetMotorcycleSize = await query('SELECT id FROM vehicle_sizes WHERE name = \'Motorcycle\'');

    const valetServicePrices = [
      { valetService: standardValet, size: valetSmallSize, price: 50.00 },
      { valetService: standardValet, size: valetMediumSize, price: 60.00 },
      { valetService: standardValet, size: valetLargeSize, price: 70.00 },
      { valetService: standardValet, size: valetMotorcycleSize, price: 40.00 },
      { valetService: premiumValet, size: valetSmallSize, price: 80.00 },
      { valetService: premiumValet, size: valetMediumSize, price: 90.00 },
      { valetService: premiumValet, size: valetLargeSize, price: 100.00 },
      { valetService: premiumValet, size: valetMotorcycleSize, price: 70.00 },
    ];

    for (const item of valetServicePrices) {
      if (item.valetService.rows.length > 0 && item.size.rows.length > 0) {
        await run(`INSERT OR REPLACE INTO valet_service_vehicle_prices (valet_service_id, vehicle_size_id, price) VALUES (?, ?, ?)`, [item.valetService.rows[0].id, item.size.rows[0].id, item.price]);
      }
    }

    // Create loyalty_tiers table
    await run(`
      CREATE TABLE IF NOT EXISTS loyalty_tiers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tier_name TEXT NOT NULL UNIQUE,
        min_bookings INTEGER,
        min_total_spent REAL,
        discount_percentage REAL DEFAULT 0,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert initial loyalty tiers
    console.log("Inserting/Updating Loyalty Tiers...");
    const initialLoyaltyTiers = [
      { tier_name: 'Bronze', min_bookings: 0, min_total_spent: 0, discount_percentage: 0, description: 'Default tier' },
      { tier_name: 'Silver', min_bookings: 5, min_total_spent: 100, discount_percentage: 5, description: '5 bookings or $100 spent' },
      { tier_name: 'Gold', min_bookings: 10, min_total_spent: 250, discount_percentage: 10, description: '10 bookings or $250 spent' },
    ];
    for (const tier of initialLoyaltyTiers) {
      await run(`INSERT OR REPLACE INTO loyalty_tiers (id, tier_name, min_bookings, min_total_spent, discount_percentage, description) VALUES ((SELECT id FROM loyalty_tiers WHERE tier_name = ?), ?, ?, ?, ?, ?)`, [tier.tier_name, tier.tier_name, tier.min_bookings, tier.min_total_spent, tier.discount_percentage, tier.description]);
    }

    // Create company_settings table
    await run(`
      CREATE TABLE IF NOT EXISTS company_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_name TEXT,
        company_email TEXT,
        company_phone TEXT,
        address TEXT,
        currency_symbol TEXT DEFAULT '$',
        vat_rate REAL DEFAULT 0.15,
        include_vat_on_booking INTEGER DEFAULT 1,
        loyalty_program_enabled INTEGER DEFAULT 0,
        free_wash_after_x_washes INTEGER,
        sms_api_key TEXT,
        sms_sender_id TEXT,
        booking_form_fields TEXT,
        receipt_fields TEXT,
        logo_url TEXT,
        show_logo_on_receipt INTEGER DEFAULT 1,
        show_vat_on_receipt INTEGER DEFAULT 1,
        receipt_modal_size TEXT DEFAULT '80mm',
        operating_hours TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert/Update Company Settings
    console.log("Inserting/Updating Company Settings...");
    await run(`INSERT OR REPLACE INTO company_settings (
      id, company_name, company_email, company_phone,
      address, vat_rate, include_vat_on_booking, loyalty_program_enabled,
      free_wash_after_x_washes, sms_api_key, sms_sender_id, booking_form_fields, receipt_fields, created_at, updated_at
    ) VALUES (
      1, 'Your Company Name', 'info@yourcompany.com', '+1234567890',
      '123 Main St, Anytown, USA', 0.15, 1, 1,
      10, 'YOUR_SMS_API_KEY', 'YOUR_SENDER_ID',
      '{"client_name":true,"phone_number":true,"marketingConsent":true,"vehicleSize":true,"licensePlate":true,"vehicleDescription":true,"tyrePolish":true,"staffNotes":true}',
      '{"logo":true,"business_name":true,"vat":true,"date":true,"queue_position":true,"customer_name":true,"phone_number":true,"vehicle":true,"wash_type":true,"services":true,"tuckshop":true,"payment_method":true,"staff":true}',
      CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    )`);

    // Create bookings table
    await run(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id INTEGER NOT NULL,
        vehicle_id INTEGER,
        payment_method TEXT NOT NULL,
        staff_notes TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        queue_position INTEGER,
        is_sale INTEGER DEFAULT 0,
        is_valet INTEGER DEFAULT 0,
        total_price REAL NOT NULL,
        tyre_polish INTEGER DEFAULT 0,
        booking_date DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE SET NULL
      )
    `);

    // Create booking_items table (junction table for services/items associated with a booking)
    await run(`
      CREATE TABLE IF NOT EXISTS booking_items (
        booking_id INTEGER NOT NULL,
        item_id INTEGER NOT NULL,
        item_type TEXT NOT NULL, -- e.g., 'wash', 'valet', 'additional_service', 'tuckshop_item'
        quantity INTEGER NOT NULL DEFAULT 1,
        price_at_booking REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (booking_id, item_id, item_type),
        FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
        -- No direct foreign key for item_id as it can refer to different tables based on item_type
      )
    `);

    console.log("Database setup and initial data insertion complete.");
  } catch (error) {
    console.error("Error during database setup:", error);
    process.exit(1);
  }
}

setupDatabase();