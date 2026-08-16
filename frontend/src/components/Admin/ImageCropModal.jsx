// components/Admin/ImageCropModal.jsx
// Free-form crop tool shown before an admin's product image upload actually
// happens. NOT a full editor — no filters, no brightness/contrast/stickers/
// text. The admin drags a crop box of ANY shape/ratio onto the image; the
// storefront is responsible for displaying the result consistently
// regardless of what shape comes out of here (see components/common/ProductPhoto.jsx).

import React, { useState, useRef, useCallback } from "react";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { RotateCcw, X, Check, Loader } from "lucide-react";
import { getPixelCrop } from "../../utils/cropImage";

// Generous default starting selection — % based so it holds regardless of
// the source image's own dimensions. No `aspect` is ever passed to
// ReactCrop, which is what makes the crop box free-form.
const DEFAULT_CROP = { unit: "%", x: 10, y: 10, width: 80, height: 80 };

export default function ImageCropModal({
    imageSrc,
    onCancel,
    onApply,
    applying = false,
}) {
    const [crop, setCrop] = useState(DEFAULT_CROP);
    const [completedCrop, setCompletedCrop] = useState(null);
    const imgRef = useRef(null);

    // Reset to the default selection once we know the image has actually
    // rendered (react-image-crop needs the real element to size against).
    const handleImageLoad = useCallback(() => {
        setCrop(DEFAULT_CROP);
        setCompletedCrop(null);
    }, []);

    const handleReset = () => {
        setCrop(DEFAULT_CROP);
        setCompletedCrop(null);
    };

    const handleApplyClick = () => {
        if (!completedCrop?.width || !completedCrop?.height || !imgRef.current) return;
        const pixelCrop = getPixelCrop(imgRef.current, completedCrop);
        onApply(pixelCrop);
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

                {/* Crop area — free-form, any aspect ratio the admin drags.
                    No `aspect` prop is passed to ReactCrop on purpose. */}
                <div
                    className="w-full flex-shrink-0 flex items-center justify-center bg-black overflow-auto"
                    style={{ maxHeight: "min(65vw, 380px)" }}
                >
                    <ReactCrop
                        crop={crop}
                        onChange={(_pixelCrop, percentCrop) => setCrop(percentCrop)}
                        onComplete={(pixelCrop) => setCompletedCrop(pixelCrop)}
                        keepSelection
                    >
                        {/* eslint-disable-next-line jsx-a11y/alt-text */}
                        <img
                            ref={imgRef}
                            src={imageSrc}
                            alt="Crop preview"
                            onLoad={handleImageLoad}
                            style={{ maxHeight: "min(65vw, 380px)", width: "auto" }}
                        />
                    </ReactCrop>
                </div>

                {/* Controls */}
                <div className="px-4 py-3 flex-shrink-0 border-t border-brand-border">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-[11px] text-brand-muted font-body m-0">
                            Drag the corners to crop any shape — the storefront will still
                            display it at a consistent size.
                        </p>
                        <button
                            type="button"
                            onClick={handleReset}
                            disabled={applying}
                            title="Reset crop"
                            className="w-7 h-7 flex items-center justify-center rounded-full bg-transparent border border-brand-border text-brand-muted hover:text-brand-gold hover:border-brand-gold disabled:cursor-not-allowed flex-shrink-0"
                        >
                            <RotateCcw size={13} />
                        </button>
                    </div>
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
                        disabled={applying || !completedCrop?.width}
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
