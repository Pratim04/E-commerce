// utils/cropImage.js
// Small canvas helper used by ImageCropModal to turn a source image + the
// pixel crop rectangle reported by react-easy-crop into a final cropped
// File/Blob that can be handed to the existing upload logic.
//
// This intentionally does ONLY cropping (position + zoom). No filters,
// no color adjustments — keep it that way.

/**
 * Loads an image from an object URL / data URL and resolves once ready.
 */
function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.addEventListener("load", () => resolve(img));
        img.addEventListener("error", (err) => reject(err));
        // Needed so canvas.toBlob doesn't throw a "tainted canvas" error when
        // the source happens to be cross-origin (not the case for local
        // object URLs, but harmless to set).
        img.setAttribute("crossOrigin", "anonymous");
        img.src = src;
    });
}

/**
 * Given an image source and a pixel crop rect (as produced by
 * react-easy-crop's onCropComplete callback), draws just that region onto a
 * canvas and resolves a Blob for it.
 *
 * @param {string} imageSrc - object URL / data URL of the original image
 * @param {{x:number,y:number,width:number,height:number}} pixelCrop
 * @param {string} mimeType - output mime type, defaults to the safest choice
 * @param {number} quality - JPEG/WebP quality (0-1)
 */
export async function getCroppedImageBlob(
    imageSrc,
    pixelCrop,
    mimeType = "image/jpeg",
    quality = 0.92,
) {
const image = await loadImage(imageSrc);

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(pixelCrop.width);
    canvas.height = Math.round(pixelCrop.height);

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context not available.");

    ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height,
    );
return new Promise((resolve, reject) => {
    canvas.toBlob(
    (blob) => {
        if (!blob) {
        reject(
            new Error("Canvas is empty — could not generate cropped image."),
        );
            return;
        }
        resolve(blob);
        },
        mimeType,
        quality,
    );
    });
}

/**
 * Convenience wrapper: same as getCroppedImageBlob but returns a File so it
 * can be dropped straight into a FormData("image", file) call exactly like
 * the original raw <input type="file"> selection did.
 */
export async function getCroppedImageFile(imageSrc, pixelCrop, originalFile) {
  // Preserve the original file's type when it's a format canvas can encode
  // back out (jpeg/png/webp); otherwise fall back to jpeg.
    const supported = ["image/jpeg", "image/png", "image/webp"];
    const mimeType = supported.includes(originalFile?.type)
    ? originalFile.type
    : "image/jpeg";

    const blob = await getCroppedImageBlob(imageSrc, pixelCrop, mimeType);

    const baseName =
        originalFile?.name?.replace(/\.[^/.]+$/, "") || "product-image";
    const ext =
    mimeType.split("/")[1] === "jpeg" ? "jpg" : mimeType.split("/")[1];

    return new File([blob], `${baseName}-cropped.${ext}`, { type: mimeType });
}
