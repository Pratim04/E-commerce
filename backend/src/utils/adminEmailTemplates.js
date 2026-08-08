// utils/adminEmailTemplates.js
// HTML template for admin-facing alert emails (new order / cancellation /
// return-exchange request). Same dark brand look as the customer emails, but
// simpler — this is an internal alert, not a customer-facing document.

const adminNotificationEmail = (title, message, ctaLabel, ctaUrl) => `
  <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#181713;color:#F0EBE0;padding:32px;border-radius:8px;">
    <p style="color:#C9A84C;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;font-family:monospace;margin:0 0 8px;">Retroriwaaz · Admin Alert</p>
    <h2 style="margin:0 0 10px;">${title}</h2>
    <p style="color:#9A9070;font-size:14px;line-height:1.6;margin:0 0 24px;">${message}</p>
    ${
      ctaUrl
        ? `<a href="${ctaUrl}" style="display:inline-block;background:#C0202A;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;padding:12px 20px;border-radius:4px;">${ctaLabel || "View in Admin Panel"}</a>`
        : ""
    }
    <p style="color:#6B6550;font-size:11px;margin:28px 0 0;">
      You're receiving this because you're an admin on Retroriwaaz.
    </p>
  </div>
`;

module.exports = { adminNotificationEmail };