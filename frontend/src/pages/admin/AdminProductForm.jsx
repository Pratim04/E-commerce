// pages/admin/AdminProductForm.jsx
// Used for both Add Product and Edit Product
// If :id param exists → edit mode (pre-fills form from API)
// If no :id → add mode (blank form)

import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Plus, X, Upload, Loader } from "lucide-react";
import api from "../../services/api";
import { SIZE_CHART_OPTIONS, DEFAULT_SIZE_CHART_KEY } from "../../data/sizeCharts";
import ImageCropModal, { PRODUCT_IMAGE_ASPECT } from "../../components/Admin/ImageCropModal";
import { getCroppedImageFile } from "../../utils/cropImage";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
const BADGES = ["", "New", "Hot", "Sale", "Limited", "Exclusive", "Trending"];
const TYPES = ["Customized", "Non-Customized"];
const CATEGORIES = ["T-Shirts", "Shirts", "Hoodies", "Sweatshirts", "Jackets", "Trousers", "Co-ords", "Accessories"];

const EMPTY_FORM = {
  name: "",
  subName: "",
  category: "",
  type: "Non-Customized",
  descriptionSections: [{ heading: "", body: "" }],
  price: "",
  originalPrice: "",
  sizes: [],
  // Real, per-size inventory — one entry per selected size, e.g.
  // [{ size: "M", quantity: 12 }]. This is what actually gates whether a
  // size can be bought; the old single `stockQuantity` total below is now
  // just auto-computed from this on submit.
  sizeQuantities: [],
  colors: [],
  images: [],
  badge: "",
  stock: "",
  inStock: true,
  exchangeable: false,
  showRating: true,
  sizeChart: DEFAULT_SIZE_CHART_KEY,
};

const inputClass = "w-full bg-brand-dark border border-brand-border rounded px-3 py-2.5 text-[13px] text-brand-gold outline-none box-border font-body";

export default function AdminProductForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const fileInputRef = useRef(null);
  const errorRef = useRef(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [newColor, setNewColor] = useState("#C0202A");
  const [uploading, setUploading] = useState(false);

  // ── Image adjustment (crop/zoom/position) queue ─────────────────────
  // Selected files are NOT uploaded immediately. Each one is routed through
  // the ImageCropModal first; only once the admin hits "Apply" does the
  // resulting cropped File get handed to the existing upload logic below.
  const [cropQueue, setCropQueue] = useState([]); // File[] still waiting to be adjusted
  const [cropIndex, setCropIndex] = useState(0);
  const [cropImageSrc, setCropImageSrc] = useState(null); // object URL for the current file
  const [pendingUploadFiles, setPendingUploadFiles] = useState([]); // cropped Files collected so far
  const [cropApplying, setCropApplying] = useState(false);

  // If edit mode — fetch existing product
  useEffect(() => {
    if (!isEdit) return;
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/admin/products/${id}`);
        const p = res.data.product;

        // Prefer the new dynamic sections. If this is an older product that
        // only has the legacy single "description" string, seed one section
        // with that text so nothing is lost. Otherwise start with one blank
        // section for the admin to fill in.
        const descriptionSections =
          p.descriptionSections?.length > 0
            ? p.descriptionSections.map(s => ({ heading: s.heading || "", body: s.body || "" }))
            : p.description
              ? [{ heading: "", body: p.description }]
              : [{ heading: "", body: "" }];

        // Prefer real per-size stock data. If this is an older product saved
        // before sizeQuantities existed, seed one zero-quantity entry per
        // selected size so the admin can fill in real counts.
        const sizeQuantities =
          p.sizeQuantities?.length > 0
            ? p.sizeQuantities.map(sq => ({ size: sq.size, quantity: sq.quantity ?? 0 }))
            : (p.sizes || []).map(s => ({ size: s, quantity: 0 }));

        setForm({
          name: p.name || "",
          subName: p.subName || "",
          category: p.category || "",
          type: p.type || "Non-Customized",
          descriptionSections,
          price: p.price || "",
          originalPrice: p.originalPrice || "",
          sizes: p.sizes || [],
          sizeQuantities,
          colors: p.colors || [],
          images: p.images || [],
          badge: p.badge || "",
          stock: p.stock ?? "",
          inStock: p.inStock ?? true,
          exchangeable: p.exchangeable ?? false,
          showRating: p.showRating ?? true,
          sizeChart: p.sizeChart || DEFAULT_SIZE_CHART_KEY,
        });
      } catch {
        setError("Failed to load product.");
      } finally {
        setFetching(false);
      }
    };
    fetchProduct();
  }, [id, isEdit]);

  // Whenever an error appears — client-side validation, image upload
  // failure, or a failed submit — scroll it into view. The banner sits at
  // the top of the form, so on a long form the admin can be scrolled well
  // past it and would otherwise never see the message appear.
  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [error]);

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  // ── Description Sections ─────────────────────────────────────────────
  // Each section is { heading, body }. Heading is optional — admin can
  // leave it blank. Order in this array = display order on the product page.
  const addDescriptionSection = () => {
    setForm(prev => ({
      ...prev,
      descriptionSections: [...prev.descriptionSections, { heading: "", body: "" }],
    }));
  };
  const removeDescriptionSection = (index) => {
    setForm(prev => ({
      ...prev,
      descriptionSections: prev.descriptionSections.filter((_, i) => i !== index),
    }));
  };
  const updateDescriptionSection = (index, key, value) => {
    setForm(prev => ({
      ...prev,
      descriptionSections: prev.descriptionSections.map((sec, i) =>
        i === index ? { ...sec, [key]: value } : sec
      ),
    }));
  };

  // ── Sizes ──────────────────────────────────────────────────────────
  // Toggling a size on/off keeps `sizeQuantities` in sync — selecting a
  // size adds a zero-quantity entry for the admin to fill in; deselecting
  // it removes that entry entirely (the size is no longer offered at all,
  // as opposed to being offered with 0 stock).
  const toggleSize = (size) => {
    setForm(prev => {
      const nowSelected = !prev.sizes.includes(size);
      return {
        ...prev,
        sizes: nowSelected
          ? [...prev.sizes, size]
          : prev.sizes.filter(s => s !== size),
        sizeQuantities: nowSelected
          ? [...prev.sizeQuantities, { size, quantity: 0 }]
          : prev.sizeQuantities.filter(sq => sq.size !== size),
      };
    });
  };

  const updateSizeQuantity = (size, value) => {
    const quantity = Math.max(0, Number(value) || 0);
    setForm(prev => ({
      ...prev,
      sizeQuantities: prev.sizeQuantities.map(sq =>
        sq.size === size ? { ...sq, quantity } : sq
      ),
    }));
  };

  const totalStock = form.sizeQuantities.reduce((sum, sq) => sum + (Number(sq.quantity) || 0), 0);

  // ── Colors ─────────────────────────────────────────────────────────
  const addColor = () => {
    if (!form.colors.includes(newColor)) {
      setForm(prev => ({ ...prev, colors: [...prev.colors, newColor] }));
    }
  };
  const removeColor = (c) => setForm(prev => ({ ...prev, colors: prev.colors.filter(x => x !== c) }));

  // ── Image Upload ───────────────────────────────────────────────────
  // Actual upload call is untouched from the original implementation — it
  // just now runs on the cropped File(s) produced by the adjustment modal
  // instead of the raw file(s) straight off disk.
  const uploadFiles = async (files) => {
    if (!files.length) return;

    setUploading(true);
    setError("");

    try {
      const uploadedUrls = [];

      for (const file of files) {
        const formData = new FormData();
        formData.append("image", file);

        const res = await api.post("/admin/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        uploadedUrls.push(res.data.url);
      }

      setForm(prev => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
    } catch (err) {
      setError("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Selecting file(s) no longer uploads immediately — it queues them for
  // the adjustment modal, one image at a time.
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    // Reset the input right away so re-selecting the same file later works,
    // same as the original behaviour.
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (!files.length) return;

    const invalid = files.filter((f) => !["image/jpeg", "image/png", "image/webp"].includes(f.type));
    if (invalid.length) {
      setError("Please select JPG, PNG, or WebP images only.");
      return;
    }

    setError("");
    setPendingUploadFiles([]);
    setCropQueue(files);
    setCropIndex(0);
    setCropImageSrc(URL.createObjectURL(files[0]));
  };

  const closeCropModal = () => {
    if (cropImageSrc) URL.revokeObjectURL(cropImageSrc);
    setCropImageSrc(null);
    setCropQueue([]);
    setCropIndex(0);
  };

  const advanceCropQueue = (collectedFiles) => {
    if (cropImageSrc) URL.revokeObjectURL(cropImageSrc);

    const nextIndex = cropIndex + 1;
    if (nextIndex < cropQueue.length) {
      setCropIndex(nextIndex);
      setCropImageSrc(URL.createObjectURL(cropQueue[nextIndex]));
    } else {
      // Queue finished — hand every adjusted image to the existing upload logic.
      setCropImageSrc(null);
      setCropQueue([]);
      setCropIndex(0);
      setPendingUploadFiles([]);
      if (collectedFiles.length) uploadFiles(collectedFiles);
    }
  };

  // "Cancel" on the adjustment modal discards just that one selected image
  // and moves on to the next queued file (if any) — nothing gets uploaded.
  const handleCropCancel = () => {
    setCropApplying(false);
    advanceCropQueue(pendingUploadFiles);
  };

  // "Apply" generates the final cropped File from the user's positioning
  // and queues it for upload once every selected image has been adjusted.
  const handleCropApply = async (pixelCrop) => {
    setCropApplying(true);
    try {
      const currentFile = cropQueue[cropIndex];
      const croppedFile = await getCroppedImageFile(cropImageSrc, pixelCrop, currentFile);
      const collected = [...pendingUploadFiles, croppedFile];
      setPendingUploadFiles(collected);
      setCropApplying(false);
      advanceCropQueue(collected);
    } catch (err) {
      setCropApplying(false);
      setError("Could not process the adjusted image. Please try again.");
      closeCropModal();
    }
  };

  const removeImage = (index) => {
    setForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  // ── Submit ─────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim()) return setError("Product name is required.");
    // if (!form.category) return setError("Category is required.");
    if (!form.price) return setError("Selling price is required.");
    if (!form.originalPrice) return setError("MRP is required.");
    if (Number(form.price) > Number(form.originalPrice)) return setError("Selling price cannot be more than MRP.");
    if (form.sizes.length === 0) return setError("Select at least one size.");
    if (form.images.length === 0) return setError("Upload at least one product image.");

    const payload = {
      ...form,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice),
      stock: Number(form.stock) || 0,
      sizeQuantities: form.sizeQuantities.map(sq => ({ size: sq.size, quantity: Number(sq.quantity) || 0 })),
      // Drop fully-empty sections (no heading, no body) rather than saving
      // blank boxes the admin never filled in.
      descriptionSections: form.descriptionSections.filter(
        s => s.heading.trim() || s.body.trim()
      ),
    };

    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/admin/products/${id}`, payload);
        setSuccess("Product updated successfully!");
      } else {
        await api.post("/admin/products", payload);
        setSuccess("Product added successfully!");
        setForm(EMPTY_FORM);
      }
      setTimeout(() => navigate("/admin/products"), 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen pt-24 bg-brand-dark text-brand-muted font-body flex items-center justify-center">
        Loading product...
      </div>
    );
  }

  const discount = form.price && form.originalPrice
    ? Math.round(((form.originalPrice - form.price) / form.originalPrice) * 100)
    : 0;

  return (
    <div className="min-h-screen pt-24 bg-brand-dark text-brand-gold font-body">

      {/* Header */}
      <div className="border-b border-brand-border px-6 pt-12 pb-7 bg-brand-dark">
        <div className="max-w-[800px] mx-auto">
          <button
            onClick={() => navigate("/admin/products")}
            className="inline-flex items-center gap-1.5 text-brand-muted text-xs font-body bg-transparent border-none cursor-pointer mb-4"
          >
            <ChevronLeft size={14} /> Back to Products
          </button>
          <p className="text-[11px] text-brand-btn tracking-[0.3em] uppercase font-body mb-2">
            Admin · {isEdit ? "Edit Product" : "Add Product"}
          </p>
          <h1 className="text-[clamp(24px,4vw,36px)] font-extrabold tracking-[-0.02em] m-0 text-brand-heading font-display">
            {isEdit ? "Edit Product" : "Add New Product"}
          </h1>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-[800px] mx-auto px-4 py-8">
        <form onSubmit={handleSubmit}>

          {error && (
            <div ref={errorRef} className="bg-brand-errorBg border border-brand-btn rounded px-3.5 py-2.5 mb-5 text-[13px] text-brand-btn font-body">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-brand-successBg border border-brand-success rounded px-3.5 py-2.5 mb-5 text-[13px] text-brand-success font-body">
              {success}
            </div>
          )}

          <div className="flex flex-col gap-6">

            {/* ── BASIC INFO ─────────────────────────────────────── */}
            <Section title="Basic Info">
              <Field label="Product Name">
                <input type="text" value={form.name} onChange={e => update("name", e.target.value)} placeholder="e.g. Midnight Sakura" className={inputClass} />
              </Field>

              <Field label="Sub Name (shown in brackets beside the name — optional)">
                <input
                  type="text"
                  value={form.subName}
                  onChange={e => update("subName", e.target.value)}
                  maxLength={60}
                  placeholder="e.g. Hand Embroidery"
                  className={inputClass}
                />
                <p className="text-[11px] text-brand-muted font-body mt-1.5 mb-0">
                  Don't type the brackets. Shows as: {form.name || "Product Name"}
                  {form.subName.trim() ? ` (${form.subName.trim().replace(/^[\s(]+/, "").replace(/[\s)]+$/, "")})` : ""}
                  {" "}— also searchable by customers.
                </p>
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Category">
                  <select value={form.category} onChange={e => update("category", e.target.value)} className={inputClass}>
                    <option value="">Select category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Type">
                  <select value={form.type} onChange={e => update("type", e.target.value)} className={inputClass}>
                    {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Field>
              </div>

            </Section>

            {/* ── DESCRIPTIONS ───────────────────────────────────── */}
            <Section title="Descriptions">
              <p className="text-[11px] text-brand-muted font-body -mt-1">
                Add as many sections as you need — e.g. Description, Fit, Material, Care Guide, Return &amp; Exchange Policy. Heading is optional.
              </p>

              <div className="flex flex-col gap-4">
                {form.descriptionSections.map((section, i) => (
                  <div
                    key={i}
                    className="relative bg-brand-dark border border-brand-border rounded-md p-4 pt-3.5"
                  >
                    {form.descriptionSections.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDescriptionSection(i)}
                        title="Remove this section"
                        className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-transparent border border-brand-border hover:border-brand-btn hover:text-brand-btn text-brand-muted cursor-pointer flex items-center justify-center"
                      >
                        <X size={12} stroke="currentColor" />
                      </button>
                    )}

                    <label className="text-[10px] text-brand-muted font-body tracking-[0.1em] uppercase block mb-1.5">
                      Heading (optional)
                    </label>
                    <input
                      type="text"
                      value={section.heading}
                      onChange={e => updateDescriptionSection(i, "heading", e.target.value)}
                      placeholder="e.g. Fit, Material, Care Guide, Exchange Policy..."
                      className={`${inputClass} mb-3 pr-8`}
                    />

                    <label className="text-[10px] text-brand-muted font-body tracking-[0.1em] uppercase block mb-1.5">
                      Description
                    </label>
                    <textarea
                      value={section.body}
                      onChange={e => updateDescriptionSection(i, "body", e.target.value)}
                      placeholder="Write this section's description here..."
                      rows={6}
                      className={`${inputClass} resize-y min-h-[130px]`}
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addDescriptionSection}
                className="flex items-center justify-center gap-1.5 w-full py-3 border-2 border-dashed border-brand-border rounded-md bg-transparent text-[13px] text-brand-muted hover:border-brand-gold hover:text-brand-gold cursor-pointer font-body"
              >
                <Plus size={15} /> Add Description Section
              </button>
            </Section>

            {/* ── PRICING ────────────────────────────────────────── */}
            <Section title="Pricing">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="MRP (Original Price ₹)">
                  <input type="number" value={form.originalPrice} onChange={e => update("originalPrice", e.target.value)} placeholder="e.g. 2999" className={inputClass} />
                </Field>
                <Field label="Selling Price ₹">
                  <input type="number" value={form.price} onChange={e => update("price", e.target.value)} placeholder="e.g. 1999" className={inputClass} />
                </Field>
              </div>
              {discount > 0 && (
                <p className="text-xs text-brand-success font-body mt-1">
                  ✓ {discount}% discount will show on product card
                </p>
              )}
            </Section>

            {/* ── STOCK ──────────────────────────────────────────── */}
            <Section title="Stock">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Quantity in Stock (shown to customers)">
                  <input type="number" value={form.stock} onChange={e => update("stock", e.target.value)} placeholder="e.g. 50" className={inputClass} />
                </Field>
                <Field label="Stock Status">
                  <div className="flex gap-2 pt-1">
                    {[true, false].map(val => (
                      <button
                        key={String(val)}
                        type="button"
                        onClick={() => update("inStock", val)}
                        className={`flex-1 py-2.5 rounded border text-xs font-bold cursor-pointer font-body ${form.inStock === val
                            ? val
                              ? "bg-brand-successBg border-brand-success text-brand-success"
                              : "bg-brand-errorBg border-brand-btn text-brand-btn"
                            : "bg-transparent border-brand-border text-brand-muted"
                          }`}
                      >
                        {val ? "In Stock" : "Out of Stock"}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mt-4">
                <Field label="Actual Stock Quantity (internal only — never shown to customers)">
                  <div className={`${inputClass} flex items-center justify-between cursor-default select-none`}>
                    <span>{totalStock}</span>
                    <span className="text-[10px] text-brand-muted">auto-totaled</span>
                  </div>
                  <p className="text-[11px] text-brand-muted font-body mt-1">
                    Auto-totaled from the per-size quantities set below in "Available Sizes."
                    Cart quantity and checkout are capped per size, and each size's count
                    decreases automatically with every order. When a size hits 0, that size
                    becomes unselectable on the storefront (the product itself stays listed
                    and other sizes stay purchasable).
                  </p>
                </Field>
              </div>
            </Section>

            {/* ── EXCHANGE ELIGIBILITY ──────────────────────────── */}
            <Section title="Exchange">
              <Field label="Allow size exchange on this product">
                <div className="flex gap-2 pt-1">
                  {[true, false].map(val => (
                    <button
                      key={String(val)}
                      type="button"
                      onClick={() => update("exchangeable", val)}
                      className={`flex-1 py-2.5 rounded border text-xs font-bold cursor-pointer font-body ${form.exchangeable === val
                          ? val
                            ? "bg-brand-successBg border-brand-success text-brand-success"
                            : "bg-brand-errorBg border-brand-btn text-brand-btn"
                          : "bg-transparent border-brand-border text-brand-muted"
                        }`}
                    >
                      {val ? "Exchangeable" : "Not Exchangeable"}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-brand-muted mt-1.5 font-body">
                  When on, customers can request a size exchange for this product after delivery. Only the size changes — never the product itself.
                </p>
              </Field>
            </Section>

            {/* ── RATING DISPLAY ──────────────────────────────────── */}
            <Section title="Rating Display">
              <Field label="Show star rating on this product">
                <div className="flex gap-2 pt-1">
                  {[true, false].map(val => (
                    <button
                      key={String(val)}
                      type="button"
                      onClick={() => update("showRating", val)}
                      className={`flex-1 py-2.5 rounded border text-xs font-bold cursor-pointer font-body ${form.showRating === val
                          ? val
                            ? "bg-brand-successBg border-brand-success text-brand-success"
                            : "bg-brand-errorBg border-brand-btn text-brand-btn"
                          : "bg-transparent border-brand-border text-brand-muted"
                        }`}
                    >
                      {val ? "Show Rating" : "Hide Rating"}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-brand-muted mt-1.5 font-body">
                  When off, the star rating and review count are hidden on the product card and product details page. The reviews section itself is unaffected — customers can still read and write reviews.
                </p>
              </Field>
            </Section>

            {/* ── SIZE CHART ───────────────────────────────────────── */}
            <Section title="Size Chart">
              <Field label="Which size chart should this product use?">
                <div className="flex flex-col gap-2 pt-1">
                  {SIZE_CHART_OPTIONS.map(opt => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => update("sizeChart", opt.key)}
                      className={`text-left px-3.5 py-2.5 rounded border text-xs font-body cursor-pointer ${
                        form.sizeChart === opt.key
                          ? "bg-brand-successBg border-brand-success text-brand-success font-bold"
                          : "bg-transparent border-brand-border text-brand-muted"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-brand-muted mt-1.5 font-body">
                  This picks which measurement table shows under "Size Chart" on the product page. Add or edit charts in <code>frontend/src/data/sizeCharts.js</code>.
                </p>
              </Field>
            </Section>

            {/* ── SIZES ──────────────────────────────────────────── */}
            <Section title="Available Sizes">
              <div className="flex gap-2.5 flex-wrap">
                {SIZES.map(size => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`w-12 h-12 rounded border text-[13px] font-bold cursor-pointer font-body ${form.sizes.includes(size)
                        ? "bg-brand-btn border-brand-btn text-white"
                        : "bg-transparent border-brand-border text-brand-muted"
                      }`}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {form.sizes.length > 0 && (
                <div className="mt-4">
                  <p className="text-[11px] text-brand-muted font-body mb-2">
                    Set real stock for each selected size. A size left at 0 becomes
                    unselectable on the storefront — it stays visible, just greyed out —
                    without affecting the other sizes or removing the product.
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {form.sizes.map(size => {
                      const qty = form.sizeQuantities.find(sq => sq.size === size)?.quantity ?? 0;
                      return (
                        <div key={size} className="flex items-center gap-2">
                          <span className="w-9 h-9 flex items-center justify-center rounded border border-brand-border text-[12px] font-bold text-brand-gold font-body flex-shrink-0">
                            {size}
                          </span>
                          <input
                            type="number"
                            min="0"
                            value={qty}
                            onChange={e => updateSizeQuantity(size, e.target.value)}
                            placeholder="0"
                            className={`${inputClass} py-2`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </Section>

            {/* ── COLORS ─────────────────────────────────────────── */}
            <Section title="Colors">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex gap-2 flex-wrap">
                  {form.colors.map((c, i) => (
                    <div key={i} className="relative">
                      {/* NOTE: dynamic admin-picked color — stays inline, not a design token. */}
                      <div className="w-9 h-9 rounded-full border-2 border-brand-border" style={{ background: c }} />
                      <button
                        type="button"
                        onClick={() => removeColor(c)}
                        className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-brand-btn border-none cursor-pointer flex items-center justify-center"
                      >
                        <X size={9} className="text-white" stroke="currentColor" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input type="color" value={newColor} onChange={e => setNewColor(e.target.value)} className="w-9 h-9 rounded-full border-none cursor-pointer bg-transparent" />
                  <button
                    type="button"
                    onClick={addColor}
                    className="flex items-center gap-1.5 bg-transparent border border-brand-border rounded px-3.5 py-[7px] text-xs text-brand-gold cursor-pointer font-body"
                  >
                    <Plus size={13} /> Add Color
                  </button>
                </div>
              </div>
            </Section>

            {/* ── IMAGES ─────────────────────────────────────────── */}
            <Section title="Product Images">

              {/* Uploaded images preview */}
              {form.images.length > 0 && (
                <div className="flex flex-wrap gap-2.5 mb-2">
                  {form.images.map((img, i) => (
                    <div key={i} className="relative w-20 h-20">
                      <img
                        src={img}
                        alt={`Product ${i + 1}`}
                        className="w-full h-full object-cover rounded-md border border-brand-border"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-brand-btn border-none cursor-pointer flex items-center justify-center"
                      >
                        <X size={11} className="text-white" stroke="currentColor" />
                      </button>
                      {i === 0 && (
                        <span className="absolute bottom-1 left-1 text-[9px] bg-brand-red text-brand-gold px-1.5 py-px rounded-[3px] font-bold font-body">
                          MAIN
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Upload button */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className={`flex items-center justify-center gap-2 w-full py-5 border-2 border-dashed rounded-md bg-transparent text-[13px] font-body transition-colors ${uploading ? "cursor-not-allowed text-brand-muted border-brand-border" : "cursor-pointer text-brand-muted border-brand-border hover:border-brand-gold"
                  }`}
              >
                {uploading
                  ? <><Loader size={16} className="animate-spin" /> Uploading...</>
                  : <><Upload size={16} /> Click to upload images (JPG, PNG, WebP)</>
                }
              </button>
              <p className="text-[11px] text-brand-muted font-body mt-1.5">
                You can select multiple images at once. First image will be the main product image.
              </p>
            </Section>

            {/* ── BADGE ──────────────────────────────────────────── */}
            <Section title="Badge (Optional)">
              <div className="flex gap-2 flex-wrap">
                {BADGES.map(b => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => update("badge", b)}
                    className={`px-4 py-[7px] rounded border text-xs font-bold cursor-pointer font-body ${form.badge === b
                        ? "bg-brand-border/[13%] border-brand-gold text-brand-gold"
                        : "bg-transparent border-brand-border text-brand-muted"
                      }`}
                  >
                    {b === "" ? "None" : b}
                  </button>
                ))}
              </div>
            </Section>

          </div>

          {/* Submit */}
          <div className="mt-8 pt-6 border-t border-brand-border flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => navigate("/admin/products")}
              className="px-6 py-3 rounded border border-brand-border bg-transparent text-brand-muted text-[13px] font-bold cursor-pointer font-body"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || uploading}
              className={`px-8 py-3 rounded border-none text-white text-[13px] font-bold font-body ${loading ? "bg-brand-muted cursor-not-allowed" : "bg-brand-btn cursor-pointer"
                }`}
            >
              {loading ? "Saving..." : isEdit ? "Save Changes" : "Add Product"}
            </button>
          </div>

        </form>
      </div>

      {cropImageSrc && (
        <ImageCropModal
          imageSrc={cropImageSrc}
          aspect={PRODUCT_IMAGE_ASPECT}
          onCancel={handleCropCancel}
          onApply={handleCropApply}
          applying={cropApplying}
        />
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-brand-dark border border-brand-border rounded-lg overflow-hidden">
      {/* TODO: header bg "#141210" has no matching config token (not even close to brand.dark). */}
      <div className="px-5 py-3.5 border-b border-brand-border" style={{ background: "#141210" }}>
        <p className="text-[11px] text-brand-gold font-body tracking-[0.15em] uppercase m-0">
          {title}
        </p>
      </div>
      <div className="p-5 flex flex-col gap-4">
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-[11px] text-brand-muted font-body tracking-[0.1em] uppercase block mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}