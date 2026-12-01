import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PostActionBar } from "@/features/community/components/post/post-action-bar";

afterEach(cleanup);

function Bar({ initial, onDelete }: { initial: boolean; onDelete?: () => void }) {
  const [appreciated, setAppreciated] = useState(initial);
  return (
    <PostActionBar
      appreciations={appreciated ? 1 : 0}
      comments={0}
      appreciated={appreciated}
      saved={false}
      onAppreciate={() => setAppreciated((v) => !v)}
      onSave={() => {}}
      onShare={() => {}}
      onCopyLink={() => {}}
      onReport={() => {}}
      onDelete={onDelete}
    />
  );
}

const heart = () => screen.getByRole("button", { name: /Apresiasi/ }).querySelector("svg");

describe("PostActionBar appreciation", () => {
  it("does not pop a heart that was already on when the page opened", () => {
    render(<Bar initial />);
    expect(heart()?.getAttribute("class")).not.toContain("rm-heart-pop");
  });

  it("pops the heart when it is switched on, and not when it is switched off", () => {
    render(<Bar initial={false} />);
    fireEvent.click(screen.getByRole("button", { name: /Apresiasi/ }));
    expect(heart()?.getAttribute("class")).toContain("rm-heart-pop");
    fireEvent.click(screen.getByRole("button", { name: /Apresiasi/ }));
    expect(heart()?.getAttribute("class")).not.toContain("rm-heart-pop");
  });

  it("stays inline below the post on mobile as well as desktop (FB-0112-04)", () => {
    render(<Bar initial={false} />);
    const toolbar = screen.getByRole("toolbar");
    expect(toolbar.className).not.toContain("max-md:hidden");
    expect(toolbar.className).not.toContain("fixed");
  });

  it("shows Hapus tulisan instead of Laporkan tulisan for own posts (FB-0112-07)", () => {
    const onDelete = vi.fn();
    render(<Bar initial={false} onDelete={onDelete} />);
    fireEvent.click(screen.getByRole("button", { name: "Lainnya" }));
    expect(screen.queryByRole("menuitem", { name: "Laporkan tulisan" })).toBeNull();
    fireEvent.click(screen.getByRole("menuitem", { name: "Hapus tulisan" }));
    expect(onDelete).toHaveBeenCalledOnce();
  });
});
