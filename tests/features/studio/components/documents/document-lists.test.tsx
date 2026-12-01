import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { resetAccount, saveAccount } from "@/features/account/account-store";
import { dayKey } from "@/features/studio/daily-progress";
import { addDays } from "@/features/studio/streak";
import { WorksList } from "@/features/studio/components/works/works-list";
import { PendingDialogs } from "@/features/studio/components/documents/pending-dialogs";
import type { DocumentList } from "@/features/studio/hooks/use-document-list";
import type { StudioDocument } from "@/features/studio/storage/document-store";
import { installDialogShim } from "@/test/dialog-shim";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }));

beforeAll(installDialogShim);
afterEach(cleanup);

it("labels a target as due today on the account day", () => {
  vi.stubEnv("TZ", "UTC");
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-19T17:30:00Z"));
  saveAccount({ profile: { timeZone: "Asia/Jakarta" } });
  try {
    const due = "2026-11-20";
    const list = listOf([{ ...doc("a", "Naskah"), targets: [{ id: "t", words: 500, due }] }]);
    list.loadedAt = Date.now();
    render(
      <ToastProvider>
        <WorksList
          list={list}
          folderId={null}
          folderName={null}
          onOpenFolder={vi.fn()}
          onArchiveAction={vi.fn()}
          onPending={vi.fn()}
        />
      </ToastProvider>,
    );
    expect(rowOf("Naskah").textContent).toContain("tenggat hari ini");
  } finally {
    cleanup();
    resetAccount();
    vi.useRealTimers();
    vi.unstubAllEnvs();
  }
});

const doc = (id: string, title: string): StudioDocument => ({
  id,
  title,
  content: { type: "doc", content: [] },
  wordCount: 120,
  version: 1,
  updatedAt: 1000,
});

function listOf(docs: StudioDocument[]): DocumentList {
  return {
    status: "ready",
    loadedAt: 5000,
    docs,
    folders: [],
    reload: vi.fn(),
    rename: vi.fn(),
    updateClassification: vi.fn(),
    duplicateActive: vi.fn(),
    setArchived: vi.fn(),
    moveTo: vi.fn(),
    trash: vi.fn(),
    restore: vi.fn(),
    deleteForever: vi.fn(),
    createFolder: vi.fn(),
    renameFolder: vi.fn(),
    updateFolder: vi.fn(),
    trashedBooks: [],
    trashBook: vi.fn(async () => true),
    restoreBook: vi.fn(),
    deleteFolder: vi.fn(async () => true),
  };
}

function renderList(
  sharedIds: ReadonlySet<string>,
  onPending = vi.fn(),
  submittedIds: ReadonlySet<string> = new Set(),
) {
  const list = listOf([doc("a", "Yang Ditunggu Nenek"), doc("b", "Catatan Pasar")]);
  render(
    <ToastProvider>
      <WorksList
        list={list}
        folderId={null}
        folderName={null}
        onOpenFolder={() => {}}
        onPending={onPending}
        onArchiveAction={vi.fn()}
        sharedIds={sharedIds}
        submittedIds={submittedIds}
      />
    </ToastProvider>,
  );
  return { onPending, list };
}

const rowOf = (title: string) => screen.getByText(title).closest("tr")!;

describe("Dokumen list, Dibagikan tag", () => {
  it("marks only the documents that have a published post", () => {
    renderList(new Set(["a"]));

    expect(within(rowOf("Yang Ditunggu Nenek")).getByText("Dibagikan")).toBeTruthy();
    expect(within(rowOf("Catatan Pasar")).queryByText("Dibagikan")).toBeNull();
  });

  it("shows no tag when nothing was shared", () => {
    renderList(new Set());
    expect(screen.queryByText("Dibagikan")).toBeNull();
  });

  it("keeps a very long title and the tag from breaking the row", () => {
    const long = "Judul yang sangat panjang ".repeat(12).trim();
    const list = listOf([doc("a", long)]);
    render(
      <ToastProvider>
        <WorksList
          list={list}
          folderId={null}
          folderName={null}
          onOpenFolder={() => {}}
          onArchiveAction={vi.fn()}
          onPending={() => {}}
          sharedIds={new Set(["a"])}
        />
      </ToastProvider>,
    );
    expect(screen.getByText("Dibagikan")).toBeTruthy();
    expect(screen.getByText(/^Judul yang sangat panjang/).closest("p")!.className).toContain(
      "overflow-wrap:anywhere",
    );
  });
});

describe("Dokumen list, Dikirim ke proyek tag", () => {
  it("marks only the documents that were sent, and can carry both tags at once", () => {
    renderList(new Set(["a"]), vi.fn(), new Set(["a", "b"]));

    const first = within(rowOf("Yang Ditunggu Nenek"));
    expect(first.getByText("Dibagikan")).toBeTruthy();
    expect(first.getByText("Dikirim ke proyek")).toBeTruthy();
    const second = within(rowOf("Catatan Pasar"));
    expect(second.getByText("Dikirim ke proyek")).toBeTruthy();
    expect(second.queryByText("Dibagikan")).toBeNull();
  });

  it("shows no tag when nothing was sent", () => {
    renderList(new Set());
    expect(screen.queryByText("Dikirim ke proyek")).toBeNull();
  });
});

describe("Dokumen list, Kirim ke proyek", () => {
  it("is off for a document with no text yet", () => {
    const empty = { ...doc("e", "Masih Kosong"), wordCount: 0 };
    render(
      <ToastProvider>
        <WorksList
          list={listOf([empty])}
          folderId={null}
          folderName={null}
          onOpenFolder={() => {}}
          onArchiveAction={vi.fn()}
          onPending={() => {}}
        />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Menu dokumen Masih Kosong" }));
    const item = screen.getAllByRole("menuitem", { name: /Kirim ke proyek/ })[0];
    expect((item as HTMLButtonElement).disabled).toBe(true);
  });

  it("is live in the document menu and opens the dialog for that document", () => {
    const { onPending } = renderList(new Set());
    fireEvent.click(screen.getByRole("button", { name: "Menu dokumen Yang Ditunggu Nenek" }));
    fireEvent.click(screen.getAllByRole("menuitem", { name: /Kirim ke proyek/ })[0]);

    expect(onPending).toHaveBeenCalledWith({
      kind: "sendToProject",
      doc: expect.objectContaining({ id: "a" }),
    });
  });

  it("shows the project picker for a pending send, and closing clears it", async () => {
    const onClose = vi.fn();
    render(
      <ToastProvider>
        <PendingDialogs
          pending={{ kind: "sendToProject", doc: doc("a", "Yang Ditunggu Nenek") }}
          list={listOf([])}
          onClose={onClose}
        />
      </ToastProvider>,
    );
    expect(screen.getByRole("dialog", { name: "Kirim ke proyek" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe("WorksList: document targets", () => {
  it("adds the nearest open target to a document's meta line", () => {
    const due = addDays(dayKey(new Date(5000)), 5);
    const withTarget: StudioDocument = {
      ...doc("a", "Yang Ditunggu Nenek"),
      targets: [{ id: "t1", words: 1000, due }],
    };
    render(
      <ToastProvider>
        <WorksList
          list={listOf([withTarget, doc("b", "Catatan Pasar")])}
          folderId={null}
          folderName={null}
          onOpenFolder={() => {}}
          onArchiveAction={vi.fn()}
          onPending={vi.fn()}
        />
      </ToastProvider>,
    );

    // The target shows in the narrow meta line and beside the title on a wide screen.
    expect(screen.getAllByText(/120 \/ 1\.000 kata · 5 hari lagi/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^Diubah .* · 120 kata/)).toHaveLength(2);
  });
});

describe("WorksList: page marks", () => {
  it("draws each document as a page that follows its kind and is hidden from readers", () => {
    const list = listOf([{ ...doc("a", "Sajak Pagi"), kind: "puisi" }, doc("b", "Catatan")]);
    render(
      <ToastProvider>
        <WorksList
          list={list}
          folderId={null}
          folderName={null}
          onOpenFolder={vi.fn()}
          onArchiveAction={vi.fn()}
          onPending={vi.fn()}
        />
      </ToastProvider>,
    );
    const poem = rowOf("Sajak Pagi").querySelector("[data-page]")!;
    expect(poem.getAttribute("data-page")).toBe("puisi");
    expect(poem.getAttribute("aria-hidden")).toBe("true");
    expect(poem.querySelectorAll("line").length).toBeGreaterThan(0);
    expect(rowOf("Catatan").querySelector("[data-page]")!.getAttribute("data-page")).toBe("polos");
  });
});

describe("Dokumen list, first empty state", () => {
  function renderEmpty(folderName: string | null) {
    const { container } = render(
      <ToastProvider>
        <WorksList
          list={listOf([])}
          folderId={folderName ? "f" : null}
          folderName={folderName}
          onOpenFolder={vi.fn()}
          onArchiveAction={vi.fn()}
          onPending={vi.fn()}
        />
      </ToastProvider>,
    );
    return container;
  }

  it("sets the writing plate beside the sentence and the way to start", () => {
    const container = renderEmpty(null);
    const plate = container.querySelector("[data-empty-art]");
    expect(plate?.getAttribute("data-empty-art")).toBe("womanWriting");
    const column = screen.getByText("Belum ada tulisan di sini.").parentElement!;
    expect(column.contains(screen.getByRole("button", { name: "Mulai menulis" }))).toBe(true);
    expect(column.contains(plate)).toBe(false);
  });

  it("stays text only inside an empty folder", () => {
    const container = renderEmpty("Draf");
    expect(screen.getByText("Folder ini masih kosong.")).toBeTruthy();
    expect(container.querySelector("[data-empty-art]")).toBeNull();
  });
});

describe("showsSearch", () => {
  it("hides the search box until there is something to search, but keeps a typed query", async () => {
    const { showsSearch } = await import("@/features/studio/components/documents/documents-view");
    expect(showsSearch(true, false, "")).toBe(false);
    expect(showsSearch(true, true, "")).toBe(true);
    expect(showsSearch(true, false, "hujan")).toBe(true);
    expect(showsSearch(false, true, "")).toBe(false);
  });
});
