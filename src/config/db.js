const mysql = require('mysql2/promise');
const logger = require('./logger');
const initialParts = require('../data/initialParts.json');

// MySQL Connection Pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Function to initialize DB
const initializeDb = async () => {
    try {
        const conn = await pool.getConnection();
        logger.info('✅ Connected to MySQL Database successfully.');

        // Initialize Catalog Table
        await conn.query(`CREATE TABLE IF NOT EXISTS parts_catalog (
            id INTEGER PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(255) NOT NULL UNIQUE,
            category VARCHAR(100) DEFAULT 'General'
        )`);

        // Initialize Requests Table (Ensure it exists with new columns)
        await conn.query(`CREATE TABLE IF NOT EXISTS requests (
            id INTEGER PRIMARY KEY AUTO_INCREMENT,
            plate VARCHAR(20),
            parts JSON,
            details TEXT,
            part_condition VARCHAR(50),
            firstName VARCHAR(100),
            lastName VARCHAR(100),
            phone VARCHAR(20),
            email VARCHAR(100),
            address VARCHAR(255),
            zip VARCHAR(20),
            city VARCHAR(100),
            address_complement VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);

        // Attempt to add columns if they don't exist (for existing DBs)
        // Note: IF NOT EXISTS for columns is not standard SQL, so we use try/catch blocks for safety on existing tables
        try { await conn.query("ALTER TABLE requests ADD COLUMN address VARCHAR(255)"); } catch (e) { logger.debug('Column address likely exists'); }
        try { await conn.query("ALTER TABLE requests ADD COLUMN zip VARCHAR(20)"); } catch (e) { logger.debug('Column zip likely exists'); }
        try { await conn.query("ALTER TABLE requests ADD COLUMN address_complement VARCHAR(255)"); } catch (e) { logger.debug('Column address_complement likely exists'); }

        // Check if catalog is empty before seeding
        const [rows] = await conn.query('SELECT COUNT(*) as count FROM parts_catalog');
        const count = rows[0].count;

        if (count === 0) {
            logger.info('🌱 Seeding parts catalog...');

            // Use INSERT IGNORE to add new parts without errors if they exist
            const values = initialParts.map(name => [name]);
            if (values.length > 0) {
                await conn.query('INSERT IGNORE INTO parts_catalog (name) VALUES ?', [values]);
            }

            const [newCount] = await conn.query('SELECT COUNT(*) as count FROM parts_catalog');
            logger.info(`✅ Catalog seeded. Total parts: ${newCount[0].count}`);
        } else {
            logger.info(`✅ Catalog loaded (Cache). Total parts: ${count}`);
        }

        conn.release();
        return true;
    } catch (err) {
        logger.error(`❌ MySQL Connection Error: ${err.message}`);
        // We throw the error so the server knows it failed
        throw err;
    }
};

module.exports = {
    pool,
    initializeDb
};
