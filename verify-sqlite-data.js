const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const dbPath = process.env.SQLITE_DB_PATH || path.resolve(__dirname, './database.sqlite');

const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
  if (err) {
    console.error('Error opening SQLite database for verification:', err.message);
  } else {
    console.log('Successfully opened SQLite database for verification at', dbPath);
  }
});

async function verifyData() {
  try {
    console.log('Verifying data in SQLite database...');

    // List all tables
    console.log('--- Tables in SQLite database ---');
    const tablesInDb = await new Promise((resolve, reject) => {
      db.all("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'", (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows.map(row => row.name));
        }
      });
    });
    if (tablesInDb.length > 0) {
      tablesInDb.forEach(table => console.log(`- ${table}`));
    } else {
      console.log('No tables found in the database (excluding sqlite_%).');
    }
    console.log('---------------------------------');

    const tables = [
      'additional_services',
      'wash_types',
      'tuckshop_items',
      'all_bookings',
      'loyalty_tiers',
      'customers',
      'user_customer_mapping',
      'vehicles',
      'bookings' // Ensure this is checked if renamed from all_bookings
    ];

    for (const table of tables) {
      const result = await new Promise((resolve, reject) => {
        db.get(`SELECT COUNT(*) as count FROM ${table}`, (err, row) => {
          if (err) {
            console.error(`Error querying table ${table}:`, err.message);
            reject(err);
          } else {
            console.log(`Raw result for ${table}:`, row);
            resolve(row);
          }
        });
      });
      console.log(`Table \'${table}\' has ${result.count} records.`);
    }

    console.log('Data verification complete.');

  } catch (error) {
    console.error('Error during data verification:', error);
  } finally {
    db.close();
  }
}

verifyData(); 