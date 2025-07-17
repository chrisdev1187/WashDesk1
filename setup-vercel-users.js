const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database path
const dbPath = path.join(__dirname, 'database.sqlite');

// Create database connection
const db = new sqlite3.Database(dbPath);

console.log('🔧 Setting up users table for Vercel integration...');

// Create users table with Vercel-compatible fields
const createUsersTable = `
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vercel_id TEXT UNIQUE,
    name TEXT,
    email TEXT UNIQUE,
    phone TEXT,
    company TEXT,
    address TEXT,
    role TEXT DEFAULT 'user',
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`;

// Create user_sessions table for session management
const createUserSessionsTable = `
CREATE TABLE IF NOT EXISTS user_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    session_token TEXT UNIQUE,
    expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
)`;

// Insert default admin user
const insertDefaultUser = `
INSERT OR IGNORE INTO users (id, vercel_id, name, email, role, status) 
VALUES (1, 'default-admin', 'Admin User', 'admin@wasdesk.com', 'admin', 'active')`;

// Update subscription tables to reference users properly
const updateSubscriptionTables = `
CREATE TABLE IF NOT EXISTS subscription_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plan_id TEXT UNIQUE NOT NULL,
    plan_name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'NGN',
    billing_cycle TEXT DEFAULT 'monthly',
    features JSON,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`;

const updateUserSubscriptionsTable = `
CREATE TABLE IF NOT EXISTS user_subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    plan_id TEXT NOT NULL,
    plan_name TEXT NOT NULL,
    status TEXT DEFAULT 'active',
    subscription_start DATETIME DEFAULT CURRENT_TIMESTAMP,
    subscription_end DATETIME,
    payment_reference TEXT,
    amount DECIMAL(10,2),
    currency TEXT DEFAULT 'NGN',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (plan_id) REFERENCES subscription_plans (plan_id)
)`;

const updatePaymentRecordsTable = `
CREATE TABLE IF NOT EXISTS payment_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    subscription_id INTEGER,
    payment_reference TEXT UNIQUE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'NGN',
    payment_method TEXT,
    status TEXT DEFAULT 'pending',
    paystack_reference TEXT,
    metadata JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (subscription_id) REFERENCES user_subscriptions (id)
)`;

// Insert default subscription plans
const insertDefaultPlans = `
INSERT OR IGNORE INTO subscription_plans (plan_id, plan_name, description, price, features) VALUES
('free', 'Free', 'Basic features for small businesses', 0.00, '["Basic booking management", "Customer database", "Queue management", "Basic reporting"]'),
('standard', 'Standard', 'Professional features for growing businesses', 5000.00, '["Everything in Free", "Marketing tools (SMS)", "Loyalty programs", "Advanced reporting", "Email support"]'),
('premium', 'Premium', 'Enterprise features for large operations', 15000.00, '["Everything in Standard", "Priority support", "Custom integrations", "Advanced analytics", "White-label options", "API access"]')
`;

// Execute all queries
db.serialize(() => {
    // Create tables
    db.run(createUsersTable, (err) => {
        if (err) {
            console.error('❌ Error creating users table:', err.message);
        } else {
            console.log('✅ Users table created/verified');
        }
    });

    db.run(createUserSessionsTable, (err) => {
        if (err) {
            console.error('❌ Error creating user_sessions table:', err.message);
        } else {
            console.log('✅ User sessions table created/verified');
        }
    });

    db.run(updateSubscriptionTables, (err) => {
        if (err) {
            console.error('❌ Error creating subscription_plans table:', err.message);
        } else {
            console.log('✅ Subscription plans table created/verified');
        }
    });

    db.run(updateUserSubscriptionsTable, (err) => {
        if (err) {
            console.error('❌ Error creating user_subscriptions table:', err.message);
        } else {
            console.log('✅ User subscriptions table created/verified');
        }
    });

    db.run(updatePaymentRecordsTable, (err) => {
        if (err) {
            console.error('❌ Error creating payment_records table:', err.message);
        } else {
            console.log('✅ Payment records table created/verified');
        }
    });

    // Insert default data
    db.run(insertDefaultUser, (err) => {
        if (err) {
            console.error('❌ Error inserting default user:', err.message);
        } else {
            console.log('✅ Default admin user created/verified');
        }
    });

    db.run(insertDefaultPlans, (err) => {
        if (err) {
            console.error('❌ Error inserting default plans:', err.message);
        } else {
            console.log('✅ Default subscription plans created/verified');
        }
    });

    // Close database connection
    db.close((err) => {
        if (err) {
            console.error('❌ Error closing database:', err.message);
        } else {
            console.log('✅ Database connection closed');
            console.log('🎉 Vercel users setup complete!');
            console.log('');
            console.log('📋 Next steps for Vercel integration:');
            console.log('1. Install Vercel Auth: npm install @vercel/auth');
            console.log('2. Set up environment variables for your auth provider');
            console.log('3. Update AuthContext to use Vercel Auth');
            console.log('4. Implement proper session management');
        }
    });
}); 