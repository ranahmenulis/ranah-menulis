import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { registerAuthors } from "@/features/community/post-model";
import { NotificationList } from "@/features/notifications/notification-list";
import type { NotificationView } from "@/features/notifications/notification-model";

afterEach(cleanup);

const ACTOR_ID = "00000000-0000-4000-8000-000000000099";

describe("NotificationList follow request actions", () => {
  it("renders Accept and Decline buttons for follow_request notifications", () => {
    registerAuthors([{ id: ACTOR_ID, name: "Larasati", handle: "larasati_", country: "ID" }]);
    const onRespond = vi.fn();
    const item: NotificationView = {
      id: "follow-request:1:100",
      kind: "follow",
      actorId: ACTOR_ID,
      others: 0,
      agoMs: 0,
      at: 100,
      text: "meminta untuk mengikutimu.",
      message: { key: "followRequest" },
      href: "/penulis/larasati_",
      target: { kind: "follow_request", requesterId: ACTOR_ID },
      read: false,
    };

    render(
      <NotificationList
        items={[item]}
        now={200}
        onOpen={() => {}}
        onRespondFollowRequest={onRespond}
      />,
    );

    expect(screen.getByText("Larasati")).toBeTruthy();
    expect(screen.getByText(/meminta untuk mengikutimu\./)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Terima" }));
    expect(onRespond).toHaveBeenCalledWith(item, ACTOR_ID, true);
    fireEvent.click(screen.getByRole("button", { name: "Tolak" }));
    expect(onRespond).toHaveBeenCalledWith(item, ACTOR_ID, false);
  });
});
