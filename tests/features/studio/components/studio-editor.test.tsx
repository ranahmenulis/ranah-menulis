import { DEFAULT_LAYOUT } from "@/features/studio/document-layout";
import { cleanup, configure, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { saveAccount } from "@/features/account/account-store";
import { emptyLog } from "@/features/studio/daily-progress";
import { StudioEditor } from "@/features/studio/components/studio-editor";
import { installDialogShim } from "@/test/dialog-shim";

const h = vi.hoisted(() => ({
  push: vi.fn(),
  updateMeta: vi.fn(),
  saveNow: vi.fn(),
  setTitle: vi.fn(),
  setHeading: vi.fn(),
  doc: {
    title: "Yang Ditunggu Nenek",
    heading: "Yang Ditunggu Nenek",
    words: 120,
    load: "ready" as "ready" | "loading",
  },
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: h.push, back: vi.fn() }) }));
vi.mock("@/features/studio/storage/store", () => ({
  studioStore: {
    updateMeta: (...args: unknown[]) => h.updateMeta(...args),
    listVersions: async () => [],
    listFolders: async () => [],
    listSummaries: async () => [{ id: "doc-2", title: "Catatan Pasar" }],
    get: async (id: string) => ({ id }),
  },
}));
vi.mock("@/features/projects/storage/store", async () => {
  const { createMemorySubmissionStore } =
    await import("@/features/projects/storage/memory-submission-store");
  return { submissionStore: createMemorySubmissionStore() };
});
vi.mock("@/features/studio/components/editor-canvas", () => ({ EditorCanvas: () => <div /> }));
vi.mock("@/features/studio/hooks/use-studio-document", () => ({
  useStudioDocument: () => ({
    load: h.doc.load,
    reload: vi.fn(),
    initial: {
      title: h.doc.title,
      heading: h.doc.heading,
      content: { type: "doc", content: [] },
    },
    editorKey: 1,
    title: h.doc.title,
    setTitle: h.setTitle,
    heading: h.doc.heading,
    setHeading: h.setHeading,
    words: h.doc.words,
    targets: [],
    setTargets: vi.fn(),
    layout: DEFAULT_LAYOUT,
    setLayout: vi.fn(),
    restoreVersion: vi.fn(),
    onContentChange: vi.fn(),
    status: "saved",
    savedAt: null,
    progress: emptyLog(),
    conflict: null,
    resolveConflict: vi.fn(),
    saveNow: h.saveNow,
    getId: () => "doc-1",
  }),
}));

beforeAll(installDialogShim);
configure({ asyncUtilTimeout: 5000 });

beforeEach(() => {
  h.push.mockReset();
  h.updateMeta.mockReset().mockResolvedValue({ id: "doc-1" });
  h.saveNow.mockReset().mockResolvedValue(true);
  h.doc.title = "Yang Ditunggu Nenek";
  h.doc.heading = "Yang Ditunggu Nenek";
  h.doc.words = 120;
  h.doc.load = "ready";
  localStorage.clear();
});
afterEach(cleanup);

function renderEditor() {
  return render(
    <ToastProvider>
      <StudioEditor documentId="doc-1" />
    </ToastProvider>,
  );
}

const ESAI = "lomba-esai-literasi-remaja";
function registerEsai() {
  const registration = {
    slug: ESAI,
    registeredAt: 1,
    agreedAt: 1,
    termsVersion: "1",
    status: "terdaftar",
  };
  localStorage.setItem("ranah.registrations", JSON.stringify({ [ESAI]: registration }));
}

const openMenu = () => fireEvent.click(screen.getByRole("button", { name: "Menu dokumen" }));

describe("StudioEditor, word count pin", () => {
  it("keeps the document total in focus mode even during a pinned sprint", () => {
    saveAccount({ prefs: { writing: { wordCountPin: "sprint" } } });
    renderEditor();
    fireEvent.click(screen.getByRole("button", { name: "Sprint" }));
    fireEvent.click(screen.getByRole("button", { name: "Mulai sprint" }));
    expect(screen.getByRole("button", { name: "Sprint: +0 kata" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Mode fokus" }));
    expect(screen.getByText("120 kata")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Sprint: +0 kata" })).toBeNull();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Sprint: +0 kata" })).toBeTruthy();
  });
});

describe("StudioEditor, quick search", () => {
  it("saves first and navigates to a different document from the editor shortcut", async () => {
    renderEditor();
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    const input = screen.getByRole("combobox", { name: "Kata kunci" });
    fireEvent.change(input, { target: { value: "pasar" } });
    await screen.findByRole("option", { name: /Catatan Pasar/ });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(h.push).toHaveBeenCalledWith("/studio/doc-2"));
    expect(h.saveNow.mock.invocationCallOrder[0]).toBeLessThan(h.push.mock.invocationCallOrder[0]);
    expect(screen.queryByRole("dialog", { name: "Cari di Studio" })).toBeNull();
  });
});

describe("StudioEditor, title in the bar", () => {
  it("edits the document title from the bar (client, 23 November 2026)", () => {
    h.setTitle.mockReset();
    renderEditor();
    const input = screen.getByRole("textbox", { name: "Nama dokumen" }) as HTMLInputElement;
    expect(input.value).toBe("Yang Ditunggu Nenek");
    fireEvent.change(input, { target: { value: "Yang Ditunggu Kakek" } });
    expect(h.setTitle).toHaveBeenCalledWith("Yang Ditunggu Kakek");
  });
});

describe("StudioEditor, no sharing from Studio", () => {
  it("has no share button: Studio only keeps documents (client, 23 November 2026)", () => {
    renderEditor();
    expect(screen.queryByRole("button", { name: "Bagikan" })).toBeNull();
  });

  it("hides the writing help button and menu entry for now (FB-3011-12)", () => {
    renderEditor();
    expect(screen.queryByRole("button", { name: "Bantuan menulis" })).toBeNull();
    openMenu();
    expect(screen.queryByRole("menuitem", { name: "Bantuan menulis" })).toBeNull();
  });
});

describe("StudioEditor, menu", () => {
  it("opens the project picker from Kirim ke proyek, and says so when you have no project yet", async () => {
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Kirim ke proyek/ }));

    expect(screen.getByRole("dialog", { name: "Kirim ke proyek" })).toBeTruthy();
    expect(await screen.findByText(/belum terdaftar di proyek yang menerima karya/)).toBeTruthy();
  });

  it("offers nothing to send while the document has no text", () => {
    h.doc.words = 0;
    renderEditor();
    openMenu();
    expect(
      (screen.getByRole("menuitem", { name: /Kirim ke proyek/ }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("stores the text first, then opens the send page with this document chosen", async () => {
    registerEsai();
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Kirim ke proyek/ }));
    fireEvent.click(await screen.findByRole("radio", { name: /Esai Literasi/ }));
    fireEvent.click(screen.getByRole("button", { name: "Lanjutkan" }));

    await waitFor(() =>
      expect(h.push).toHaveBeenCalledWith(`/projects/${ESAI}/kirim?dokumen=doc-1`),
    );
    expect(h.saveNow).toHaveBeenCalled();
  });

  it("stays and says so when the text cannot be stored before sending", async () => {
    h.saveNow.mockResolvedValue(false);
    registerEsai();
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Kirim ke proyek/ }));
    fireEvent.click(await screen.findByRole("radio", { name: /Esai Literasi/ }));
    fireEvent.click(screen.getByRole("button", { name: "Lanjutkan" }));

    await screen.findByText(/belum tersimpan di perangkat ini/);
    expect(h.push).not.toHaveBeenCalled();
  });

  it("offers Ekspor only when the document has text, and opens the export dialog", () => {
    h.doc.words = 0;
    const { unmount } = renderEditor();
    openMenu();
    expect((screen.getByRole("menuitem", { name: /Ekspor/ }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    unmount();

    h.doc.words = 120;
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Ekspor/ }));
    expect(screen.getByRole("dialog", { name: "Ekspor dokumen" })).toBeTruthy();
  });

  it("opens the page layout dialog from the menu, even for an empty draft", () => {
    h.doc.words = 0;
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Tata letak halaman/ }));
    expect(screen.getByRole("dialog", { name: "Tata letak halaman" })).toBeTruthy();
  });

  it("offers Target dokumen only for a document with content, and opens its dialog", () => {
    h.doc.words = 0;
    h.doc.title = "";
    h.doc.heading = "";
    const { unmount } = renderEditor();
    openMenu();
    expect(
      (screen.getByRole("menuitem", { name: /Target dokumen/ }) as HTMLButtonElement).disabled,
    ).toBe(true);
    unmount();

    h.doc.words = 120;
    h.doc.title = "Yang Ditunggu Nenek";
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Target dokumen/ }));
    expect(screen.getByRole("dialog", { name: "Target dokumen" })).toBeTruthy();
  });

  it("offers Riwayat versi only for a document with content, and opens the panel", () => {
    h.doc.words = 0;
    h.doc.title = "";
    h.doc.heading = "";
    const { unmount } = renderEditor();
    openMenu();
    expect(
      (screen.getByRole("menuitem", { name: /Riwayat versi/ }) as HTMLButtonElement).disabled,
    ).toBe(true);
    unmount();

    h.doc.words = 120;
    h.doc.title = "Yang Ditunggu Nenek";
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Riwayat versi/ }));
    expect(screen.getByRole("dialog", { name: "Riwayat versi" })).toBeTruthy();
  });

  it("moves the document to Sampah after storing it, then returns to the Studio list", async () => {
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Pindah ke sampah/ }));

    await waitFor(() => expect(h.push).toHaveBeenCalledWith("/studio"));
    expect(h.saveNow).toHaveBeenCalled();
    expect(h.updateMeta).toHaveBeenCalledWith("doc-1", { deletedAt: expect.any(Number) });
    await screen.findByText("Dokumen dipindah ke Sampah.");
  });

  it("Urungkan restores the document and opens it again", async () => {
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Pindah ke sampah/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Urungkan" }));

    await waitFor(() => expect(h.push).toHaveBeenLastCalledWith("/studio/doc-1"));
    expect(h.updateMeta).toHaveBeenLastCalledWith("doc-1", { deletedAt: null });
  });

  it("stays in the editor and says so when the text cannot be stored first", async () => {
    h.saveNow.mockResolvedValue(false);
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Pindah ke sampah/ }));

    await screen.findByText("Dokumen belum bisa dipindah. Coba lagi.");
    expect(h.updateMeta).not.toHaveBeenCalled();
    expect(h.push).not.toHaveBeenCalled();
  });

  it("stays in the editor when the document cannot be found to move", async () => {
    h.updateMeta.mockResolvedValue(null);
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Pindah ke sampah/ }));

    await screen.findByText("Dokumen belum bisa dipindah. Coba lagi.");
    expect(h.push).not.toHaveBeenCalled();
  });

  it("offers nothing to move to Sampah while nothing is written", () => {
    h.doc.title = "";
    h.doc.heading = "";
    h.doc.words = 0;
    renderEditor();
    openMenu();
    expect(
      (screen.getByRole("menuitem", { name: /Pindah ke sampah/ }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("says so, and does not open the document, when Urungkan cannot restore it", async () => {
    renderEditor();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /Pindah ke sampah/ }));
    await screen.findByRole("button", { name: "Urungkan" });
    h.push.mockClear();
    h.updateMeta.mockRejectedValueOnce(new Error("idb"));

    fireEvent.click(screen.getByRole("button", { name: "Urungkan" }));

    await screen.findByText(/belum bisa dipulihkan/);
    expect(h.push).not.toHaveBeenCalled();
  });
});

describe("StudioEditor, back to Studio", () => {
  const back = () => screen.getByRole("button", { name: "Kembali ke Studio" });

  it("saves what was written, then opens the document list", async () => {
    renderEditor();
    fireEvent.click(back());

    await waitFor(() => expect(h.push).toHaveBeenCalledWith("/studio"));
    expect(h.saveNow.mock.invocationCallOrder[0]).toBeLessThan(h.push.mock.invocationCallOrder[0]);
  });

  it("stays and says why when the text could not be stored", async () => {
    h.saveNow.mockResolvedValue(false);
    renderEditor();
    fireEvent.click(back());

    await screen.findByText(/jadi belum bisa ditutup/);
    expect(h.push).not.toHaveBeenCalled();
  });

  it("is there while the document is still opening, so the writer is never stuck", () => {
    h.doc.load = "loading";
    renderEditor();
    expect(back()).toBeTruthy();
  });
});
