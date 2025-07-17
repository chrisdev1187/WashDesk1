const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Checking table structure...\n');

db.serialize(() => {
    // Get all table names
    db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
        if (err) {
            console.error('Error getting tables:', err);
        } else {
            console.log('All tables:');
            rows.forEach(row => console.log(`  - ${row.name}`));
        }
    });

    // Check wash_types table structure
    db.all("PRAGMA table_info(wash_types)", (err, rows) => {
        if (err) {
            console.error('Error checking wash_types structure:', err);
        } else {
            console.log('\nWash Types table structure:');
            rows.forEach(row => console.log(`  - ${row.name} (${row.type})`));
        }
    });

    // Check additional_services table structure
    db.all("PRAGMA table_info(additional_services)", (err, rows) => {
        if (err) {
            console.error('Error checking additional_services structure:', err);
        } else {
            console.log('\nAdditional Services table structure:');
            rows.forEach(row => console.log(`  - ${row.name} (${row.type})`));
        }
    });

    // Check valet_services table structure
    db.all("PRAGMA table_info(valet_services)", (err, rows) => {
        if (err) {
            console.error('Error checking valet_services structure:', err);
        } else {
            console.log('\nValet Services table structure:');
            rows.forEach(row => console.log(`  - ${row.name} (${row.type})`));
        }
    });
});

setTimeout(() => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err);
        } else {
            console.log('\n✅ Database connection closed');
        }
    });
}, 3000); 