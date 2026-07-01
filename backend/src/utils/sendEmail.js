// utils/sendEmail.js
// Shared Nodemailer helper — reuses the same EMAIL_USER / EMAIL_PASS from .env
// that OTP emails already use. Import this wherever you need to send an email
// instead of creating a new transporter each time.

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send an email.
 * @param {string} to      recipient email address
 * @param {string} subject email subject line
 * @param {string} html    email body (HTML)
 */
const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `"Retroriwaaz" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
  } catch (error) {
    // Never let an email failure break the order flow — just log it.
    console.error(`Failed to send email to ${to}:`, error.message);
  }
};

module.exports = sendEmail;
