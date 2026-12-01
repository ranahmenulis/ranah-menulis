import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { TrashList } from "@/features/studio/components/documents/document-lists";
import { FolderHead } from "@/features/studio/components/documents/folder-head";
import { ListEmpty } from "@/features/studio/components/documents/list-empty";
import { PendingDialogs } from "@/features/studio/components/documents/pending-dialogs";
import { WorksList } from "@/features/studio/components/works/works-list";
import type { DocumentList } from "@/features/studio/hooks/use-document-list";
import type { StudioDocument, StudioFolder } from "@/features/studio/storage/document-store";
import { installDialogShim } from "@/test/dialog-shim";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }));
vi.mock("@/features/studio/components/book/folder-cover", () => ({ FolderCover: () => null }));

beforeAll(installDialogShim);
afterEach(cleanup);

const book: StudioFolder = { id: "b", name: "Buku Laut", createdAt: 1, kind: "book" };
const plain: StudioFolder = { id: "f", name: "Bismillah", createdAt: 1 };
const doc = (id: string, over: Partial<StudioDocument> = {}): StudioDocument => ({
  id,
  title: id,
  content: { type: "doc" },
  wordCount: 120,
  version: 1,
  updatedAt: 1000,
  folderId: null,
  deletedAt: null,
  ...over,
});

function listOf(over: Partial<DocumentList> = {}): DocumentList {
  return {
    status: "ready",
    loadedAt: 5000,
    docs: [],
    folders: [],
    trashedBooks: [],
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
    trashBook: vi.fn(async () => true),
    restoreBook: vi.fn(async () => {}),
    deleteFolder: vi.fn(async () => true),
    ...over,
  };
}

const openMenu = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

function renderWorks(list: DocumentList, onPending = vi.fn()) {
  render(
    <ToastProvider>
      <WorksList
        list={list}
        folderId={null}
        folderName={null}
        onOpenFolder={vi.fn()}
        onPending={onPending}
        onArchiveAction={vi.fn()}
      />
    </ToastProvider>,
  );
}

describe("removing folders and books", () => {
  it("moves a book to Sampah from its ⋯ menu, with Urungkan (FB-0112-08)", async () => {
    const list = listOf({ docs: [doc("c1", { folderId: "b" })], folders: [book] });
    renderWorks(list);
    openMenu("Menu folder Buku Laut");
    fireEvent.click(screen.getByRole("menuitem", { name: /Pindah ke sampah/ }));
    await waitFor(() => expect(list.trashBook).toHaveBeenCalledWith("b"));
    expect(await screen.findByText("Buku dan babnya dipindah ke Sampah.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Urungkan" }));
    expect(list.restoreBook).toHaveBeenCalledWith("b");
  });

  it("asks before deleting a plain folder and says the works move out (FB-0112-11)", async () => {
    const onPending = vi.fn();
    const list = listOf({ folders: [plain] });
    renderWorks(list, onPending);
    openMenu("Menu folder Bismillah");
    fireEvent.click(screen.getByRole("menuitem", { name: "Hapus folder" }));
    expect(onPending).toHaveBeenCalledWith({ kind: "deleteFolder", folder: plain });

    cleanup();
    render(
      <ToastProvider>
        <PendingDialogs
          pending={{ kind: "deleteFolder", folder: plain }}
          list={list}
          onClose={vi.fn()}
        />
      </ToastProvider>,
    );
    const dialog = screen.getByRole("alertdialog");
    expect(dialog.textContent).toContain("tidak ikut terhapus");
    fireEvent.click(within(dialog).getByRole("button", { name: "Hapus folder" }));
    await waitFor(() => expect(list.deleteFolder).toHaveBeenCalledWith("f"));
    expect(
      await screen.findByText("Folder dihapus. Isinya kini ada di Semua naskah."),
    ).toBeTruthy();
  });

  it("lists a book in Sampah as one row and keeps its chapters out of the list", () => {
    const trashed = { ...book, deletedAt: 4000 };
    const list = listOf({
      trashedBooks: [trashed],
      docs: [
        doc("Bab satu", { folderId: "b", deletedAt: 4000 }),
        doc("Lepas", { deletedAt: 3000 }),
      ],
    });
    const onPending = vi.fn();
    render(<TrashList list={list} onPending={onPending} />);
    expect(screen.getByText("Buku Laut")).toBeTruthy();
    expect(screen.getByText(/Buku · 1 bab/)).toBeTruthy();
    expect(screen.queryByText("Bab satu")).toBeNull();
    expect(screen.getByText("Lepas")).toBeTruthy();

    fireEvent.click(screen.getAllByRole("button", { name: "Pulihkan" })[0]);
    expect(list.restoreBook).toHaveBeenCalledWith("b");
    openMenu("Menu buku Buku Laut");
    // Both rows keep their menu in the DOM; the book row comes first.
    fireEvent.click(screen.getAllByRole("menuitem", { name: "Hapus permanen" })[0]);
    expect(onPending).toHaveBeenCalledWith({ kind: "deleteBook", folder: trashed, chapters: 1 });
  });
});

describe("an open, empty folder (FB-0112-10)", () => {
  it("names the folder as a heading with its own ⋯ menu", () => {
    const onPending = vi.fn();
    render(
      <FolderHead
        folder={plain}
        headingRef={{ current: null }}
        onBack={vi.fn()}
        onPending={onPending}
      />,
    );
    expect(screen.getByRole("heading", { name: "Bismillah" })).toBeTruthy();
    openMenu("Menu folder Bismillah");
    fireEvent.click(screen.getByRole("menuitem", { name: "Hapus folder" }));
    expect(onPending).toHaveBeenCalledWith({ kind: "deleteFolder", folder: plain });
  });

  it("offers one button that writes into the folder", () => {
    const onNew = vi.fn();
    render(
      <ListEmpty
        folderId="f"
        folderName="Bismillah"
        searching={false}
        filtering={false}
        onNewDocument={onNew}
      />,
    );
    expect(screen.getByText("Folder ini masih kosong.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Tulis di folder ini" }));
    expect(onNew).toHaveBeenCalled();
  });
});
