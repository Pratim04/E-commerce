// utils/sendEmail.js
// Shared email helper using Resend's HTTP API.
//
// Why not Nodemailer/SMTP: Render blocks outbound SMTP ports (25/465/587) on
// free web services, which causes ETIMEDOUT on every send. Resend sends over
// plain HTTPS, so it works regardless of hosting tier.
//
// Env vars required:
//   RESEND_API_KEY   - from the Resend dashboard
//   EMAIL_FROM       - e.g. 'Retroriwaaz <onboarding@resend.dev>' for testing,
//                       or 'Retroriwaaz <noreply@retroriwaaz.com>' once a
//                       domain is verified in Resend for production use.
//                       NOTE: the resend.dev test address can only deliver to
//                       your own Resend account email — verify a real domain
//                       before launch so OTPs can reach actual customers.
//
// Import this wherever you need to send an email instead of creating a new
// client each time.

const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Send an email.
 * @param {string} to      recipient email address
 * @param {string} subject email subject line
 * @param {string} html    email body (HTML)
 */
const sendEmail = async (to, subject, html) => {
    try {
        const { data, error } = await resend.emails.send({
            from: process.env.EMAIL_FROM || "Retroriwaaz <onboarding@resend.dev>",
            to,
            subject,
            html,
        });

        if (error) {
            // Never let an email failure break the order flow — just log it.
            console.error(`Failed to send email to ${to}:`, error.message || error);
                return;
        }

    return data;
    } catch (error) {
        console.error(`Failed to send email to ${to}:`, error.message);
    }
};

module.exports = sendEmail;
