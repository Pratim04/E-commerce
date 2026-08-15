// components/admin/ImageCropModal.jsx
// Simple image positioning/zoom modal shown before an admin's product image
// upload actually happens. NOT a full editor — no filters, no brightness /
// contrast / stickers / text. Only drag-to-position + zoom + crop, matching
// the aspect ratio the storefront already expects for product images
// (aspect-[5/6], see ProductCard.jsx / ProductDetailsPage.jsx / WishlistPage.jsx).

import React, { useCallback, useState } from "react";
import Cropper from "react-easy-crop";
import { RotateCcw, X, Check, Loader } from "lucide-react";

// Matches the aspect-[5/6] used everywhere product images are displayed.
export const PRODUCT_IMAGE_ASPECT = 5 / 6;

export default function ImageCropModal({
    imageSrc,
    aspect = PRODUCT_IMAGE_ASPECT,
    onCancel,
    onApply,
    applying = false,
}) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

    const handleCropComplete = useCallback((_croppedArea, croppedAreaPixelsResult) => {
        setCroppedAreaPixels(croppedAreaPixelsResult);
    }, []);

    const handleReset = () => {
        setCrop({ x: 0, y: 0 });
        setZoom(1);
    };

    const handleApplyClick = () => {
        if (!croppedAreaPixels) return;
        onApply(croppedAreaPixels);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4">
            <div className="w-full max-w-md bg-brand-dark border border-brand-border rounded-md overflow-hidden flex flex-col max-h-[92vh]">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-brand-border flex-shrink-0">
                    <h3 className="m-0 text-[13px] font-display tracking-wide text-brand-gold">
                        Adjust Image
                    </h3>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={applying}
                        className="w-7 h-7 flex items-center justify-center rounded-full bg-transparent border-none cursor-pointer text-brand-muted hover:text-brand-gold disabled:cursor-not-allowed"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Crop area */}
                <div className="relative w-full flex-shrink-0" style={{ height: "min(65vw, 380px)" }}>
                    <Cropper
                        image={imageSrc}
                        crop={crop}
                        zoom={zoom}
                        aspect={aspect}
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={handleCropComplete}
                        objectFit="contain"
                        style={{
                            containerStyle: { backgroundColor: "#1D1D1D" },
                            cropAreaStyle: { border: "2px solid #FCFFFC" },
                        }}
                    />
                </div>

                {/* Controls */}
                <div className="px-4 py-3 flex-shrink-0 border-t border-brand-border">
                    <div className="flex items-center gap-3">
                        <span className="text-[11px] font-body text-brand-muted w-9">Zoom</span>
                        <input
                            type="range"
                            min={1}
                            max={3}
                            step={0.01}
                            value={zoom}
                            onChange={(e) => setZoom(Number(e.target.value))}
                            className="flex-1 accent-brand-btn"
                        />
                        <button
                            type="button"
                            onClick={handleReset}
                            disabled={applying}
                            title="Reset position and zoom"
                            className="w-7 h-7 flex items-center justify-center rounded-full bg-transparent border border-brand-border text-brand-muted hover:text-brand-gold hover:border-brand-gold disabled:cursor-not-allowed flex-shrink-0"
                        >
                            <RotateCcw size={13} />
                        </button>
                    </div>
                    <p className="text-[11px] text-brand-muted font-body mt-2 mb-0">
                        Drag the image to reposition. Only the area inside the frame will be uploaded.
                    </p>
                </div>

                {/* Actions */}
                <div className="flex gap-2.5 px-4 py-3 border-t border-brand-border flex-shrink-0">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={applying}
                        className="flex-1 py-2.5 rounded-md border border-brand-border text-brand-muted text-[13px] font-body bg-transparent cursor-pointer hover:border-brand-gold hover:text-brand-gold disabled:cursor-not-allowed"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleApplyClick}
                        disabled={applying || !croppedAreaPixels}
                        className="flex-1 py-2.5 rounded-md border-none bg-brand-btn text-white text-[13px] font-body cursor-pointer flex items-center justify-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {applying
                            ? <><Loader size={14} className="animate-spin" /> Applying...</>
                            : <><Check size={14} /> Apply</>
                        }
                    </button>
                </div>
            </div>
        </div>
    );
}