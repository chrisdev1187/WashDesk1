const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Creating subscription tables...');

db.serialize(() => {
    // Create users table
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            is_active INTEGER DEFAULT 1,
            is_onboarded INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error creating users table:', err);
        } else {
            console.log('✅ users table created/verified');
        }
    });

    // Create user_subscriptions table
    db.run(`
        CREATE TABLE IF NOT EXISTS user_subscriptions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            plan_id TEXT NOT NULL,
            plan_name TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'active',
            payment_reference TEXT,
            amount_paid REAL,
            subscription_start DATETIME,
            subscription_end DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    `, (err) => {
        if (err) {
            console.error('Error creating user_subscriptions table:', err);
        } else {
            console.log('✅ user_subscriptions table created/verified');
        }
    });

    // Create subscription_features table
    db.run(`
        CREATE TABLE IF NOT EXISTS subscription_features (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            plan_id TEXT NOT NULL,
            feature_name TEXT NOT NULL,
            feature_description TEXT,
            is_enabled INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error creating subscription_features table:', err);
        } else {
            console.log('✅ subscription_features table created/verified');
        }
    });

    // Insert default features for each plan
    const standardFeatures = [
        'unlimited_bookings',
        'customer_management', 
        'loyalty_programs',
        'sms_notifications',
        'basic_reporting',
        'email_support',
        'mobile_responsive',
        'receipt_generation'
    ];

    const premiumFeatures = [
        'unlimited_bookings',
        'customer_management',
        'loyalty_programs', 
        'sms_notifications',
        'advanced_analytics',
        'priority_support',
        'custom_feature_requests',
        '24_7_phone_support',
        'onboarding_assistance',
        'api_access',
        'white_label_options',
        'dedicated_account_manager'
    ];

    // Insert standard plan features
    standardFeatures.forEach(feature => {
        db.run(`
            INSERT OR IGNORE INTO subscription_features (plan_id, feature_name, feature_description)
            VALUES ('standard', ?, ?)
        `, [feature, `Access to ${feature.replace('_', ' ')}`]);
    });

    // Insert premium plan features  
    premiumFeatures.forEach(feature => {
        db.run(`
            INSERT OR IGNORE INTO subscription_features (plan_id, feature_name, feature_description)
            VALUES ('premium', ?, ?)
        `, [feature, `Access to ${feature.replace('_', ' ')}`]);
    });

    console.log('✅ Default subscription features inserted');
});

db.close((err) => {
    if (err) {
        console.error('Error closing database:', err);
    } else {
        console.log('✅ Database connection closed');
        console.log('🎉 Subscription tables setup complete!');
    }
}); 