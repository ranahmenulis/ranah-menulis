import { afterEach, describe, expect, it, vi } from "vitest";
import type { FileStore } from "@/lib/files/file-store";
import { storeImage } from "@/lib/files/store-image";

const PNG = new File(
  [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])],
  "cover.png",
  { type: "image/png" },
);

const okStore = (): FileStore => ({
  put: vi.fn(async () => {}),
  get: vi.fn(async () => null),
  delete: vi.fn(async () => {}),
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("storeImage", () => {
  it("falls back to JPEG/PNG when canvas refuses WebP (Safari/iOS WebKit)", async () => {
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 400, height: 600, close: vi.fn() })),
    );
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((cb, type) => {
      // Simulate Safari/iOS WebKit returning image/png whenever image/webp is requested.
      const outType = type === "image/webp" ? "image/png" : (type ?? "image/png");
      cb(new Blob(["img"], { type: outType }));
    });

    const store = okStore();
    const result = await storeImage(PNG, store, 100);
    expect(result).toMatchObject({ ok: true });
    expect(store.put).toHaveBeenCalledTimes(1);
    const saved = (store.put as ReturnType<typeof vi.fn>).mock.calls[0]?.[0];
    expect(saved.type).toBe("image/jpeg");
  });

  it("reports storage failure as 'store' rather than an unreadable image", async () => {
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 400, height: 600, close: vi.fn() })),
    );
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((cb, type) => {
      cb(new Blob(["img"], { type: type ?? "image/webp" }));
    });

    const failingStore: FileStore = {
      put: vi.fn(async () => {
        throw new Error("storage refused");
      }),
      get: vi.fn(async () => null),
      delete: vi.fn(async () => {}),
    };

    const result = await storeImage(PNG, failingStore, 100);
    expect(result).toMatchObject({ ok: false, problem: "store" });
  });
});
