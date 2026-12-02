import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sendEmail } from "@/lib/email/resend";

const ORIGINAL_KEY = process.env.RESEND_API_KEY;
const ORIGINAL_FROM = process.env.RESEND_FROM_EMAIL;

beforeEach(() => {
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  vi.restoreAllMocks();
});

afterEach(() => {
  if (ORIGINAL_KEY === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = ORIGINAL_KEY;
  if (ORIGINAL_FROM === undefined) delete process.env.RESEND_FROM_EMAIL;
  else process.env.RESEND_FROM_EMAIL = ORIGINAL_FROM;
});

describe("sendEmail (Resend)", () => {
  it("returns unconfigured when RESEND_API_KEY is missing", async () => {
    const result = await sendEmail({
      to: "penulis@ranahmenulis.com",
      subject: "Halo",
      html: "<p>Halo</p>",
    });
    expect(result).toEqual({ ok: false, reason: "unconfigured" });
  });

  it("posts to Resend REST API with default RanahMenulis sender and returns the message id", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: "email_123" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const result = await sendEmail({
      to: "penulis@ranahmenulis.com",
      subject: "Selamat datang",
      html: "<p>Halo</p>",
      text: "Halo",
    });

    expect(result).toEqual({ ok: true, id: "email_123" });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer re_test_key",
        }),
      }),
    );
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(body).toMatchObject({
      from: "RanahMenulis <noreply@ranahmenulis.com>",
      to: ["penulis@ranahmenulis.com"],
      subject: "Selamat datang",
      html: "<p>Halo</p>",
      text: "Halo",
    });
  });

  it("returns rejected when Resend answers with an HTTP error", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ message: "Domain not verified" }), { status: 403 }),
    );

    const result = await sendEmail({
      to: "penulis@ranahmenulis.com",
      subject: "Tes",
      html: "<p>Tes</p>",
    });
    expect(result).toEqual({ ok: false, reason: "rejected", message: "Domain not verified" });
  });

  it("returns network when fetch throws", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));

    const result = await sendEmail({
      to: "penulis@ranahmenulis.com",
      subject: "Tes",
      html: "<p>Tes</p>",
    });
    expect(result).toEqual({ ok: false, reason: "network", message: "offline" });
  });
});
