const nodemailer = require('nodemailer');
const logger = require('../config/logger');

// Configure transporter
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

const generateEmailHtml = (data) => {
    const { id, plate, parts, details, firstName, lastName, phone, email, city } = data;
    const fullName = `${firstName} ${lastName}`;

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; border: 1px solid #ddd; border-radius: 8px; overflow: hidden; }
            .header { background-color: #000; color: #fff; padding: 20px; text-align: center; }
            .header h1 { margin: 0; font-size: 24px; text-transform: uppercase; }
            .header span { color: #d35400; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .order-id { text-align: center; font-size: 18px; font-weight: bold; margin-bottom: 20px; color: #555; }
            .info-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; background: #fff; }
            .info-table td { padding: 12px; border-bottom: 1px solid #eee; }
            .info-table td:first-child { font-weight: bold; color: #666; width: 40%; }
            .parts-list { background: #fff; padding: 15px; border: 1px solid #eee; margin-bottom: 20px; }
            .parts-list ul { margin: 0; padding-left: 20px; }
            .details-box { background: #fff3cd; padding: 15px; border: 1px solid #ffeeba; margin-bottom: 20px; color: #856404; }
            .footer { background-color: #eee; padding: 15px; text-align: center; font-size: 12px; color: #888; }
            .btn { display: inline-block; background-color: #d35400; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 4px; margin-top: 10px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>DISTRIB<span>.CARS</span></h1>
            </div>
            <div class="content">
                <div class="order-id">Demande de Devis #${id}</div>
                
                <table class="info-table">
                    <tr><td>Véhicule</td><td>${plate}</td></tr>
                    <tr><td>Client</td><td>${fullName}</td></tr>
                    <tr><td>Téléphone</td><td><a href="tel:${phone}" style="color: #d35400; font-weight:bold; text-decoration: none;">${phone}</a></td></tr>
                    <tr><td>Email</td><td>${email || '-'}</td></tr>
                    <tr><td>Email</td><td>${email || '-'}</td></tr>
                    <tr><td>Adresse</td><td>${data.address || '-'} <br> ${data.complement ? data.complement + '<br>' : ''} ${data.zip || ''} ${city || ''}</td></tr>
                </table>

                <div class="parts-list">
                    <h3 style="margin-top: 0; border-bottom: 1px solid #eee; padding-bottom: 10px;">Pièces demandées</h3>
                    <ul style="margin: 0; padding-left: 20px;">
                        ${parts.map(p => `<li><strong>${p.name}</strong> <span style="color: #666; font-size: 0.9em;">(${p.condition})</span></li>`).join('')}
                    </ul>
                </div>

                ${details ? `<div class="details-box"><strong>Précisions / Détails :</strong><br>${details}</div>` : ''}

                <div style="text-align: center;">
                    <a href="tel:${phone}" class="btn">Appeler le client</a>
                </div>
            </div>
            <div class="footer">
                <p>Cet email a été généré automatiquement par votre site web.</p>
                <p>© 2025 DISTRIB.CARS</p>
            </div>
        </div>
    </body>
    </html>
    `;
};

const sendNotification = async (data) => {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        logger.error('SMTP Configuration missing in .env');
        return false;
    }

    const mailOptions = {
        from: `"Distrib.Cars" <${process.env.SMTP_USER}>`,
        to: process.env.EMAIL_TO || "contact@distrib.cars",
        subject: `[Devis #${data.id}] ${data.parts.length} Pièce(s) - ${data.plate}`,
        html: generateEmailHtml(data)
    };

    try {
        let emailInfo = await transporter.sendMail(mailOptions);
        logger.info(`Email sent successfully: ${emailInfo.messageId}`);
        return true;
    } catch (error) {
        logger.error(`Error sending email: ${error.message}`);
        return false;
    }
};

module.exports = { sendNotification };
