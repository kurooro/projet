const { pool: db } = require('../config/db');
const { sendNotification } = require('../services/emailService');
const logger = require('../config/logger');
const { z } = require('zod');
const xss = require('xss');

// Validation Schema
const RequestSchema = z.object({
    plate: z.string().regex(/^((?!SS)[A-HJ-NP-TV-Z]{2}[-]?[0-9]{3}[-]?[A-HJ-NP-TV-Z]{2})|([0-9]{1,4}[ ]?[A-Z]{2,3}[ ]?[0-9]{2})$/, "Format invalide (Ex: AA-123-AA ou 1234 AB 56)"),
    parts: z.array(z.object({
        name: z.string().min(2),
        condition: z.enum(['Neuf', 'Occasion', 'Peu importe', 'Mixte'])
    })).min(1, "Au moins une pièce requise"),
    details: z.string().max(500).optional(),
    condition: z.string().optional(),
    firstName: z.string().min(2),
    lastName: z.string().min(2),
    phone: z.string().regex(/^0[1-9]\d{8}$/, "Numéro de téléphone invalide"),
    email: z.string().email("Email invalide"),
    address: z.string().optional(),
    zip: z.string().optional(),
    city: z.string().optional(),
    complement: z.string().optional()
});

exports.createRequest = async (req, res) => {
    logger.info('--- NEW REQUEST RECEIVED ---');

    // 1. Validation
    const validation = RequestSchema.safeParse(req.body);
    if (!validation.success) {
        logger.warn(`Validation Error: ${JSON.stringify(validation.error.format())}`);
        return res.status(400).json({
            success: false,
            message: 'Données invalides.',
            errors: validation.error.format()
        });
    }

    // 2. Sanitization
    const requestData = validation.data;
    const cleanDetails = requestData.details ? xss(requestData.details) : '';
    const cleanFirstName = xss(requestData.firstName);
    const cleanLastName = xss(requestData.lastName);
    const cleanAddress = requestData.address ? xss(requestData.address) : '';
    const cleanZip = requestData.zip ? xss(requestData.zip) : '';
    const cleanCity = requestData.city ? xss(requestData.city) : '';
    const cleanComplement = requestData.complement ? xss(requestData.complement) : '';

    // 3. Database Insertion
    const partsJson = JSON.stringify(requestData.parts);
    const sql = `INSERT INTO requests (plate, parts, details, part_condition, firstName, lastName, phone, email, address, zip, city, address_complement) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const params = [requestData.plate, partsJson, cleanDetails, requestData.condition || 'Mixte', cleanFirstName, cleanLastName, requestData.phone, requestData.email, cleanAddress, cleanZip, cleanCity, cleanComplement];

    try {
        const [result] = await db.query(sql, params);
        const requestId = result.insertId;

        logger.info(`Request saved to DB (ID: ${requestId})`);

        // 4. Email Notification (Async)
        sendNotification({
            id: requestId,
            plate: requestData.plate,
            parts: requestData.parts,
            details: cleanDetails,
            condition: requestData.condition,
            firstName: cleanFirstName,
            lastName: cleanLastName,
            phone: requestData.phone,
            email: requestData.email,
            address: cleanAddress,
            zip: cleanZip,
            city: cleanCity,
            complement: cleanComplement
        });

        res.json({
            success: true,
            message: 'Demande reçue avec succès.',
            id: requestId
        });

    } catch (err) {
        logger.error(`Database Error: ${err.message}`);
        res.status(500).json({ success: false, message: 'Erreur interne serveur.' });
    }
};
