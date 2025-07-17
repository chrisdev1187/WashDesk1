const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Auto-populating service points for new services...');

db.serialize(() => {
    // Add service points for new wash types
    db.run(`
        INSERT OR IGNORE INTO service_points (service_type, service_id, points_per_service, created_at, updated_at)
        SELECT 'wash', id, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        FROM wash_types wt
        WHERE NOT EXISTS (
            SELECT 1 FROM service_points sp 
            WHERE sp.service_type = 'wash' AND sp.service_id = wt.id
        )
    `, (err) => {
        if (err) {
            console.error('Error adding wash type points:', err);
        } else {
            console.log('✅ Wash type points auto-populated');
        }
    });

    // Add service points for new additional services
    db.run(`
        INSERT OR IGNORE INTO service_points (service_type, service_id, points_per_service, created_at, updated_at)
        SELECT 'additional_service', id, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        FROM additional_services as
        WHERE NOT EXISTS (
            SELECT 1 FROM service_points sp 
            WHERE sp.service_type = 'additional_service' AND sp.service_id = as.id
        )
    `, (err) => {
        if (err) {
            console.error('Error adding additional service points:', err);
        } else {
            console.log('✅ Additional service points auto-populated');
        }
    });

    // Add service points for new valet services
    db.run(`
        INSERT OR IGNORE INTO service_points (service_type, service_id, points_per_service, created_at, updated_at)
        SELECT 'valet', id, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        FROM valet_services vs
        WHERE NOT EXISTS (
            SELECT 1 FROM service_points sp 
            WHERE sp.service_type = 'valet' AND sp.service_id = vs.id
        )
    `, (err) => {
        if (err) {
            console.error('Error adding valet service points:', err);
        } else {
            console.log('✅ Valet service points auto-populated');
        }
    });
});

db.close((err) => {
    if (err) {
        console.error('Error closing database:', err);
    } else {
        console.log('✅ Database connection closed');
        console.log('🎉 Service points auto-population complete!');
    }
}); 