const { pool: db } = require('../config/db');
const logger = require('../config/logger');

exports.getCatalog = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT name, category FROM parts_catalog ORDER BY name ASC');
        res.json(rows);
    } catch (err) {
        logger.error(`Catalog Error: ${err.message}`);
        res.status(500).json({ success: false, message: 'Erreur récupération catalogue.' });
    }
};
