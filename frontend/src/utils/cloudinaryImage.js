// utils/cloudinaryImage.js
//
// Injects Cloudinary delivery-time transformations into an already-stored
// Cloudinary URL, without needing to re-upload or change anything on the
// backend. Cloudinary URLs look like:
//
//   https://res.cloudinary.com/<cloud>/image/upload/v169.../retroriwaaz/products/xyz.jpg
//
// We insert a transformation segment right after "/upload/":
//
//   https://res.cloudinary.com/<cloud>/image/upload/f_auto,q_auto,w_400/v169.../retroriwaaz/products/xyz.jpg
//
// f_auto  -> serves WebP/AVIF to browsers that support it, falls back to the
//            original format otherwise (this is the biggest win — free format
//            optimization, no re-upload needed).
// q_auto  -> Cloudinary picks the best quality/size tradeoff automatically.
// w_      -> caps the delivered width so a thumbnail doesn't download the
//            same bytes as a full product-detail image.
//
// Safe to call on non-Cloudinary URLs (e.g. local fallback images) — it just
// returns them unchanged.

export function getOptimizedImage(url, width) {
  if (!url || typeof url !== "string") return url;
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url; // not a Cloudinary URL — nothing to do
  }

  const transform = width ? `f_auto,q_auto,w_${width}` : "f_auto,q_auto";
  return url.replace("/upload/", `/upload/${transform}/`);
}