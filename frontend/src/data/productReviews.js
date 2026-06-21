// data/productReviews.js
// Dummy review data keyed by product id. Each product can have zero or more
// reviews. Replace with a real API call (GET /api/products/:id/reviews) later.

export const MOCK_REVIEWS = {
  1: [
    {
      id: "r1",
      author: "Priya M.",
      rating: 5,
      date: "2026-05-12",
      title: "Beautiful craftsmanship",
      text: "The embroidery detail is even better in person. Fit was true to size and the fabric feels premium.",
      images: [],
      verified: true,
    },
    {
      id: "r2",
      author: "Rohan K.",
      rating: 4,
      date: "2026-04-28",
      title: "Great quality, slightly long",
      text: "Loved the color and stitching. The kurta runs a bit long for my height but overall very happy with the purchase.",
      images: [],
      verified: true,
    },
  ],
  3: [
    {
      id: "r3",
      author: "Ananya S.",
      rating: 5,
      date: "2026-06-02",
      title: "Perfect everyday shirt",
      text: "Soft fabric, holds shape after wash, and the print doesn't fade. Ordered a second one in another color.",
      images: [],
      verified: true,
    },
  ],
};

export function getReviewsForProduct(productId) {
  return MOCK_REVIEWS[productId] || [];
}

export function getAverageRating(reviews) {
  if (!reviews || reviews.length === 0) return 0;
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return total / reviews.length;
}
