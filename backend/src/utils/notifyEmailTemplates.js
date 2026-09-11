// utils/notifyEmailTemplates.js
// HTML template for the "back in stock" email, matching the Retroriwaaz
// brand look used in orderEmailTemplates.js (dark background, gold accents).

const restockEmail = (product, size) => {
  const image = product.images?.[0];
  const url = `${process.env.FRONTEND_URL || "http://localhost:3000"}/product/${product._id}`;

  return `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#181713;color:#F0EBE0;padding:32px;border-radius:8px;">
      <p style="color:#C9A84C;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;font-family:monospace;margin:0 0 8px;">Retroriwaaz</p>
      <h2 style="margin:0 0 6px;">Back in Stock!</h2>
      <p style="color:#9A9070;font-size:14px;margin:0 0 24px;">
        Good news — the piece you were waiting for is available again${size ? ` in size <strong style="color:#F0EBE0;">${size}</strong>` : ""}.
      </p>

      ${image ? `<img src="${image}" alt="${product.name}" style="width:100%;max-height:320px;object-fit:cover;border-radius:6px;margin-bottom:16px;" />` : ""}

      <p style="font-size:16px;font-weight:700;color:#F0EBE0;margin:0 0 4px;">${product.name}</p>
      <p style="font-size:15px;color:#C9A84C;font-weight:700;margin:0 0 20px;">₹${product.price.toLocaleString()}</p>

      <a href="${url}" style="display:inline-block;background:#C0202A;color:#fff;text-decoration:none;font-size:13px;font-weight:700;font-family:monospace;padding:12px 22px;border-radius:4px;">
        Shop Now
      </a>

      <p style="font-size:11px;color:#6B6550;margin:28px 0 0;">
        Stock is limited — this is a one-time alert for this restock.
      </p>
    </div>
  `;
};

module.exports = { restockEmail };
