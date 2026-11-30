import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NewWritingDialog } from "@/features/studio/components/documents/new-writing-dialog";
import { installDialogShim } from "@/test/dialog-shim";

const h = vi.hoisted(() => ({
  push: vi.fn(),
  createFolder: vi.fn(),
  duplicate: vi.fn(),
  save: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: h.push, back: vi.fn() }) }));
vi.mock("@/features/studio/storage/store", () => ({
  studioStore: {
    createFolder: (...args: unknown[]) => h.createFolder(...args),
    duplicate: (...args: unknown[]) => h.duplicate(...args),
    save: (...args: unknown[]) => h.save(...args),
  },
}));
vi.mock("@/features/studio/storage/cover-store", () => ({ coverFileStore: {} }));
vi.mock("@/lib/files/use-stored-file-url", () => ({
  useStoredFileUrl: () => ({ status: "missing", url: null }),
}));

beforeAll(installDialogShim);
afterEach(cleanup);
beforeEach(() => {
  h.push.mockReset();
  h.createFolder.mockReset().mockResolvedValue({ id: "buku-1", name: "Pulang", createdAt: 0 });
  h.duplicate.mockReset().mockResolvedValue({ id: "impor-1", title: "Cerpen Baru", version: 1 });
  h.save.mockReset().mockImplementation(async (input: { id: string; title: string }) => ({
    ok: true,
    doc: { ...input, version: 1, updatedAt: 1 },
    progress: { day: "2026-11-30", docs: {} },
  }));
});

const open = (collectionId: string | null = null, onClose = vi.fn()) => {
  render(<NewWritingDialog collectionId={collectionId} onClose={onClose} />);
  return onClose;
};

describe("NewWritingDialog", () => {
  it("offers Dokumen, Impor (middle), and Buku in order", () => {
    open();
    expect(screen.getByRole("heading", { name: "Mau menulis apa?" })).toBeTruthy();
    const buttons = screen
      .getAllByRole("button")
      .map((b) => b.textContent ?? "")
      .filter((text) => /^(Dokumen|Impor|Buku)/.test(text));
    expect(buttons.map((t) => t.split(/(?=[A-Z])/)[0])).toEqual(["Dokumen", "Impor", "Buku"]);
  });

  it("asks for a document name first, saves it with empty writing heading, and opens the editor", async () => {
    const onClose = open("rak");
    fireEvent.click(screen.getByRole("button", { name: /Dokumen/ }));
    expect(screen.getByRole("heading", { name: "Beri nama dokumen" })).toBeTruthy();

    // Submitting blank name shows validation error.
    fireEvent.click(screen.getByRole("button", { name: "Mulai menulis" }));
    expect(screen.getByText("Isi nama dokumen terlebih dahulu.")).toBeTruthy();
    expect(h.save).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Nama dokumen"), {
      target: { value: " Catatan Bab 1 " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Mulai menulis" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(h.save).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Catatan Bab 1",
        heading: "",
        wordCount: 0,
        folderId: "rak",
      }),
      0,
    );
    const savedId = (h.save.mock.calls[0][0] as { id: string }).id;
    expect(h.push).toHaveBeenCalledWith(`/studio/${savedId}`);
  });

  it("imports a file, saves it into the open folder, and opens the editor", async () => {
    const onClose = open("rak");
    fireEvent.click(screen.getByRole("button", { name: /^Impor/ }));

    const input = screen.getByLabelText("Pilih file") as HTMLInputElement;
    const file = new File(["Satu dua tiga.\n\nEmpat lima."], "Draf_Baru.txt", {
      type: "text/plain",
    });
    fireEvent.change(input, { target: { files: [file] } });

    const titleField = (await screen.findByLabelText("Judul dokumen")) as HTMLInputElement;
    expect(titleField.value).toBe("Draf Baru");
    fireEvent.change(titleField, { target: { value: "Cerpen Baru" } });
    fireEvent.click(screen.getByRole("button", { name: "Impor & buka" }));

    await waitFor(() => expect(h.push).toHaveBeenCalledWith("/studio/impor-1"));
    expect(h.duplicate).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Cerpen Baru", wordCount: 5, folderId: "rak" }),
      "Cerpen Baru",
    );
    expect(onClose).toHaveBeenCalled();
  });

  it("asks for a book's title, creates it, then opens its chapters", async () => {
    const onClose = open("rak");
    fireEvent.click(screen.getByRole("button", { name: /Buku/ }));
    fireEvent.change(screen.getByLabelText(/Judul buku/), { target: { value: " Pulang " } });
    fireEvent.click(screen.getByRole("button", { name: "Buat buku" }));
    await waitFor(() => expect(h.push).toHaveBeenCalledWith("/studio/naskah/buku-1/isi"));
    expect(h.createFolder).toHaveBeenCalledWith("Pulang", { kind: "book", collectionId: "rak" });
    expect(onClose).toHaveBeenCalled();
  });

  it("asks a new book for its type and synopsis up front", async () => {
    open();
    fireEvent.click(screen.getByRole("button", { name: /Buku/ }));
    fireEvent.change(screen.getByLabelText(/Judul buku/), { target: { value: "Pulang" } });
    fireEvent.change(screen.getByLabelText(/Jenis buku/), { target: { value: "novel" } });
    fireEvent.change(screen.getByLabelText(/Sinopsis/), {
      target: { value: " Seorang anak pulang ke kampung. " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Buat buku" }));
    await waitFor(() =>
      expect(h.createFolder).toHaveBeenCalledWith("Pulang", {
        kind: "book",
        genre: "novel",
        synopsis: "Seorang anak pulang ke kampung.",
      }),
    );
  });

  it("keeps the book form open when creating fails", async () => {
    h.createFolder.mockRejectedValueOnce(new Error("offline"));
    const onClose = open();
    fireEvent.click(screen.getByRole("button", { name: /Buku/ }));
    fireEvent.change(screen.getByLabelText(/Judul buku/), { target: { value: "Pulang" } });
    fireEvent.click(screen.getByRole("button", { name: "Buat buku" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
    expect(h.push).not.toHaveBeenCalled();
  });
});
