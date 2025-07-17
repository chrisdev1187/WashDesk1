const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Testing database connection and queries...\n');

// Test the exact same query that the API uses
const testQuery = `
    SELECT
        c.id,
        c.name,
        c.phone_number as phone,
        c.marketing_consent,
        COUNT(b.id) AS booking_count,
        MAX(b.created_at) AS last_booking_date
    FROM
        clients c
    LEFT JOIN
        bookings b ON c.id = b.client_id
    WHERE
        c.marketing_consent = 1
    GROUP BY
        c.id, c.name, c.phone_number, c.marketing_consent
    ORDER BY
        c.name ASC
`;

db.all(testQuery, (err, rows) => {
    if (err) {
        console.error('Error with marketing query:', err);
    } else {
        console.log('Marketing query result:');
        console.log('Rows found:', rows.length);
        rows.forEach((row, index) => {
            console.log(`Row ${index + 1}:`, row);
        });
    }
    
    // Test simple query
    db.all("SELECT COUNT(*) as count FROM clients WHERE marketing_consent = 1", (err, rows) => {
        if (err) {
            console.error('Error with simple count query:', err);
        } else {
            console.log('\nSimple count query result:', rows);
        }
        
        // Test all clients
        db.all("SELECT id, name, marketing_consent FROM clients", (err, rows) => {
            if (err) {
                console.error('Error with all clients query:', err);
            } else {
                console.log('\nAll clients:');
                rows.forEach(row => console.log(`  - ID: ${row.id}, Name: ${row.name}, Marketing Consent: ${row.marketing_consent}`));
            }
            
            db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err);
                } else {
                    console.log('\n✅ Database connection closed');
                }
            });
        });
    });
}); 