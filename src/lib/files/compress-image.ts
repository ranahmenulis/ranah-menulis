import { fitWithin } from "./image-fit";
import { IMAGE_MAX_SIDE, IMAGE_QUALITY } from "./limits";

export type CompressedImage = {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
};

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

type DecodedSource = {
  image: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
};

function loadHtmlImage(file: Blob): Promise<DecodedSource> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        image: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        close: () => {},
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image decode failed"));
    };
    img.src = url;
  });
}

async function decodeImage(file: Blob): Promise<DecodedSource> {
  if (typeof createImageBitmap === "function") {
    try {
      // `imageOrientation` keeps phone photos upright now that EXIF is dropped.
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      return {
        image: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      };
    } catch {
      try {
        const bitmap = await createImageBitmap(file);
        return {
          image: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          close: () => bitmap.close(),
        };
      } catch {
        // Fall back to an HTMLImageElement below when createImageBitmap rejects options or formats.
      }
    }
  }
  return loadHtmlImage(file);
}

async function encodeCanvas(canvas: HTMLCanvasElement): Promise<Blob> {
  const candidates: Array<[string, number | undefined]> = [
    ["image/webp", IMAGE_QUALITY],
    ["image/jpeg", IMAGE_QUALITY],
    ["image/png", undefined],
  ];
  for (const [type, quality] of candidates) {
    const blob = await toBlob(canvas, type, quality);
    if (blob && blob.type === type) return blob;
  }
  throw new Error("image encode unavailable");
}

function readDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Resizes a picked image to at most IMAGE_MAX_SIDE on its longest side and re-encodes it (WebP
 * where supported, falling back to JPEG/PNG on Safari/iOS WebKit). Re-encoding through a canvas
 * also drops EXIF (camera, location). Rejects when the file cannot be decoded or encoded.
 */
export async function compressImage(file: Blob): Promise<CompressedImage> {
  const source = await decodeImage(file);
  try {
    const { width, height } = fitWithin(source.width, source.height, IMAGE_MAX_SIDE);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas unavailable");
    context.drawImage(source.image, 0, 0, width, height);
    const blob = await encodeCanvas(canvas);
    return { blob, dataUrl: await readDataUrl(blob), width, height };
  } finally {
    source.close();
  }
}
