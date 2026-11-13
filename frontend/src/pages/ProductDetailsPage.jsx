// pages/ProductDetailsPage.jsx
import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { Heart, ShoppingBag, Star, ChevronLeft, RefreshCw } from "lucide-react";
import api from "../services/api";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

import SizeSelector from "../components/ProductDetails/SizeSelector";
import DescriptionAccordion from "../components/ProductDetails/DescriptionAccordion";
import AvailableOffers from "../components/Coupons/AvailableOffers";
import ShareButton from "../components/ProductDetails/ShareButton";
import { getOptimizedImage } from "../utils/cloudinaryImage";
import ReviewsSection from "../components/ProductDetails/ReviewsSection";
import DeliveryCheck from "../components/ProductDetails/DeliveryCheck";
import NotifyMeButton from "../components/ProductDetails/NotifyMeButton";
import ProductDetailsSkeleton from "../components/ProductDetails/ProductDetailsSkeleton";
import { useCartWishlist } from "../context/CartWishlistContext";
import { useLaunchLock } from "../context/LaunchLockcontext";
import ProductCard from "../components/CustomProductCard/ProductCard";
import SubName from "../components/Common/SubName";

// Display-only label for the product "type" — the underlying stored value
// stays "Customized"/"Non-Customized" (used by filters, routes, and the
// admin panel), this just changes what the customer sees on this page.
const TYPE_DISPLAY_LABELS = {
  Customized: "RetroRiwaaz Original",
  "Non-Customized": "Chic & Casuals",
};
const typeDisplayLabel = (type) => TYPE_DISPLAY_LABELS[type] || type;

export default function ProductDetailsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const { addToCart, toggleWishlist, isWishlisted } = useCartWishlist();
  const { locked } = useLaunchLock();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSize, setSelectedSize] = useState(null);
  const [sizeError, setSizeError] = useState("");
  const [cartFlash, setCartFlash] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const swiperRef = useRef(null);
  const [recommendedProducts, setRecommendedProducts] = useState([]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/admin/public/products/${id}`);
        setProduct(res.data.product);
        const allProducts = await api.get("/admin/public/products");
        const recommended = allProducts.data.products
          .filter(
            (p) =>
              p._id !== res.data.product._id &&
              p.category === res.data.product.category
          )
          .sort(() => Math.random() - 0.4)
          .slice(0, 4);

        setRecommendedProducts(recommended);
      } catch (err) {
        setError("Product not found.");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // smooth scroll after click
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth", // use "auto" if you don't want animation
    });
  }, [id]);
  // Deep-link support: /product/:id#reviews scrolls straight to the reviews
  // section (used by the "Write Review" button on delivered orders).
  useEffect(() => {
    if (!loading && product && location.hash === "#reviews") {
      const el = document.getElementById("reviews");
      if (el) {
        // slight delay so the reviews section has actually rendered
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 100);
      }
    }
  }, [loading, product, location.hash]);

  if (loading) {
    return <ProductDetailsSkeleton />;
  }

  if (error || !product) {
    return (
      <div className="min-h-screen pt-[120px] text-center bg-brand-dark text-brand-description font-body">
        <p className="text-base mb-4">Product not found.</p>
        <Link to="/ShopAll" className="text-brand-gold text-[13px]">← Back to all products</Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product._id);
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  // Per-size stock check — mirrors the logic in SizeSelector so the page
  // knows whether the currently selected size can actually be bought.
  const isSizeInStock = (size) => {
    if (!product.sizeAvailability || product.sizeAvailability.length === 0) return true;
    const entry = product.sizeAvailability.find(a => a.size === size);
    return entry ? entry.inStock : true;
  };
  const selectedSizeOutOfStock = selectedSize && !isSizeInStock(selectedSize);

  const handleAddToCart = async () => {
    if (!selectedSize) { setSizeError("Please select a size before adding to cart."); return; }
    if (selectedSizeOutOfStock) { setSizeError("This size is out of stock."); return; }
    setSizeError("");
    const result = await addToCart({ ...product, id: product._id, image: product.images?.[0] || "" }, selectedSize);
    if (!result.success) {
      setSizeError(result.message);
      return;
    }
    setCartFlash(true);
    setTimeout(() => setCartFlash(false), 1500);
  };

  return (
    <div className="min-h-screen pt-24 bg-brand-dark text-brand-gold font-body">

      {/* Back link */}
      <div className="max-w-[1200px] mx-auto px-4 pt-5">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 text-brand-muted text-xs font-body bg-transparent border-none cursor-pointer"
        >
          <ChevronLeft size={14} /> Back to products
        </button>
      </div>

      <div className="product-details-grid max-w-[1200px] mx-auto px-4 pt-4 grid grid-cols-1 gap-5 md:gap-8 md:grid-cols-2">

        {/* Images */}
        <div>
          {/* Main image — swipeable */}
          <div className="relative aspect-[5/6] bg-brand-dark rounded-lg overflow-hidden border border-brand-border mb-2">
            {product.images?.length > 0 ? (
              <Swiper
                onSwiper={(sw) => (swiperRef.current = sw)}
                onSlideChange={(sw) => setActiveImage(sw.activeIndex)}
                className="w-full h-full"
              >
                {product.images.map((img, i) => (
                  <SwiperSlide key={i}>
                    <img src={getOptimizedImage(img, 800)} alt={product.name} className="w-full h-full object-cover" />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-brand-muted">No image</div>
            )}
            {product.badge && (
              <span className="absolute top-3 left-3 text-[10px] font-bold tracking-[0.08em] px-2 py-1 rounded-[3px] bg-brand-dark border border-brand-border text-brand-gold font-body z-10">
                {product.badge.toUpperCase()}
              </span>
            )}
            <div className="absolute top-3 right-3 bg-brand-btn text-white text-[11px] font-bold px-2 py-1 rounded-[3px] font-body z-10">
              -{discount}%
            </div>
          </div>

          {/* Thumbnail strip — horizontally scrollable so extra images never
              push the page wider than the viewport (was causing horizontal
              page shift on mobile with many images) */}
          {product.images?.length > 1 && (
            <div className="flex gap-2 w-full max-w-full overflow-x-auto overscroll-x-contain pb-1 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {product.images.map((img, i) => (
                <div
                  key={i}
                  onClick={() => swiperRef.current?.slideTo(i)}
                  className={`w-[60px] h-[60px] rounded overflow-hidden border-2 cursor-pointer flex-shrink-0 ${activeImage === i ? "border-brand-gold" : "border-brand-border"
                    }`}
                >
                  <img src={getOptimizedImage(img, 120)} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-[11px] text-brand-muted uppercase tracking-[0.15em] font-body mb-1">
            {product.category} {product.type ? `· ${typeDisplayLabel(product.type)}` : ""}
          </p>
          <h1 className="text-2xl md:text-[28px] font-extrabold text-brand-heading font-display mb-1.5 leading-tight">
            {product.name}<SubName text={product.subName} />
          </h1>

          {/* Rating */}
          {product.showRating !== false && (
            <div className="flex items-center gap-2 mb-2.5">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map(i => (
                  <Star
                    key={i}
                    size={14}
                    className={i <= Math.round(product.rating) ? "text-brand-gold" : "text-brand-border"}
                    fill={i <= Math.round(product.rating) ? "currentColor" : "none"}
                    stroke="currentColor"
                  />
                ))}
              </div>
              <span className="text-xs text-brand-muted font-body">{product.rating} ({product.reviews} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2.5 mb-3">
            <span className="text-2xl font-extrabold text-brand-gold font-body">₹{product.price.toLocaleString()}</span>
            <span className="text-sm text-brand-muted line-through font-body">₹{product.originalPrice.toLocaleString()}</span>
            <span className="text-[13px] text-brand-success font-semibold font-body">{discount}% off</span>
          </div>

          {/* Colors */}
          {product.colors?.length > 0 && (
            <div className="mb-3">
              <p className="text-[11px] text-brand-muted font-body tracking-[0.1em] uppercase mb-1.5">Color</p>
              <div className="flex gap-2">
                {product.colors.map((c, i) => (
                  // NOTE: dynamic per-product color from API data — not a design token, stays inline.
                  <div key={i} className="w-6 h-6 rounded-full border-2 border-brand-border" style={{ background: c }} />
                ))}
              </div>
            </div>
          )}

          {/* Size selector */}
          <SizeSelector
            sizes={product.sizes}
            sizeAvailability={product.sizeAvailability}
            selectedSize={selectedSize}
            onSelectSize={(s) => { setSelectedSize(s); setSizeError(""); }}
            sizeChartKey={product.sizeChart}
          />
          {sizeError && <p className="text-xs text-brand-btn mt-0 mb-2 font-body">{sizeError}</p>}

          {/* Stock status — reflects the selected size once one is chosen,
              falls back to the overall product status before that */}
          <div className="mb-2.5">
            {!product.inStock ? (
              <span className="text-xs text-brand-btn font-body">● Out of Stock</span>
            ) : selectedSize ? (
              selectedSizeOutOfStock ? (
                <span className="text-xs text-brand-btn font-body">● Out of Stock</span>
              ) : (
                <span className="text-xs text-brand-success font-body">● In Stock {product.stock > 0 ? `(${product.stock} left)` : ""}</span>
              )
            ) : (
              <span className="text-xs text-brand-success font-body">● In Stock {product.stock > 0 ? `(${product.stock} left)` : ""}</span>
            )}
          </div>

          {/* Available Offers — coupon wallet, right below the product */}
          <div className="mb-3">
            <AvailableOffers mode="info" subtotal={product.price} compact />
          </div>

          {/* Cart flash */}
          {cartFlash && (
            <div className="mb-2.5 px-3.5 py-2 bg-brand-successBg border border-brand-success rounded text-xs text-brand-success font-body">
              ✓ Added to cart!
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 mb-3 flex-wrap">
            {locked ? (
              <button
                disabled
                title="Orders open soon"
                className="flex-1 min-w-[180px] px-5 py-3 rounded border border-brand-border bg-brand-dark text-brand-muted text-[13px] font-bold font-body cursor-not-allowed flex items-center justify-center gap-2"
              >
                Launching Soon
              </button>
            ) : !product.inStock ? (
              <NotifyMeButton productId={product._id} />
            ) : selectedSizeOutOfStock ? (
              <NotifyMeButton productId={product._id} size={selectedSize} />
            ) : (
              <button
                onClick={handleAddToCart}
                className="flex-1 min-w-[180px] px-5 py-3 rounded border-none bg-brand-btn text-white text-[13px] font-bold font-body cursor-pointer flex items-center justify-center gap-2"
              >
                <ShoppingBag size={16} /> Add to Cart
              </button>
            )}

            <button
              onClick={() => toggleWishlist({ ...product, id: product._id })}
              className="w-11 h-11 rounded border border-brand-border bg-brand-dark flex items-center justify-center cursor-pointer"
            >
              <Heart
                size={18}
                className={wishlisted ? "text-brand-btn" : "text-brand-border"}
                fill={wishlisted ? "currentColor" : "none"}
                stroke="currentColor"
              />
            </button>

            <ShareButton title={product.name} />
          </div>

          {/* Description — collapsible sections (material, care, returns…) */}
          <div className="mt-3">
            <DescriptionAccordion
              sections={product.descriptionSections}
              fallbackDescription={product.description}
            />
          </div>

          {/* Return/exchange policy note */}
          <div className="flex items-center gap-1.5 mt-3 mb-3 text-[11px] text-brand-muted font-body">
            <RefreshCw size={12} className="flex-shrink-0" />
            Easy returns &amp; refunds — available within 2 days of delivery
          </div>

          {/* Delivery check — last item in the info panel */}
          <DeliveryCheck />
        </div>
      </div>

      {/* Reviews */}
      <div className="border-t border-brand-border mt-12" id="reviews">
        <ReviewsSection productId={product._id} />
      </div>

      {/* You May Also Like */}
      <div className="max-w-[1200px] mx-auto my-12 px-4">
        <h2 className="text-[22px] font-extrabold text-brand-heading font-display mb-6">
          You May Also Like
        </h2>

        <div className="recommended-products-grid grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
          {recommendedProducts.map((item) => (
            <ProductCard key={item._id} product={{ ...item, id: item._id }} />
          ))}
        </div>
      </div>
    </div>
  );
}