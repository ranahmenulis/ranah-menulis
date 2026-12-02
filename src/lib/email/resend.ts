import "server-only";
import { getResendEnv } from "@/lib/env.server";

export type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  from?: string;
};

export type SendEmailResult =
  | { ok: true; id: string }
  | { ok: false; reason: "unconfigured" | "rejected" | "network"; message?: string };

const RESEND_ENDPOINT = "https://api.resend.com/emails";

/**
 * Sends a transactional email through the Resend REST API (server-only, zero extra SDK deps).
 * Uses `RESEND_API_KEY` and `RESEND_FROM_EMAIL` (defaults to `RanahMenulis <noreply@ranahmenulis.com>`).
 */
export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const env = getResendEnv();
  if (!env) return { ok: false, reason: "unconfigured" };
  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: input.from?.trim() || env.from,
        to: Array.isArray(input.to) ? input.to : [input.to],
        subject: input.subject,
        html: input.html,
        ...(input.text ? { text: input.text } : {}),
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
    };
    if (!response.ok || !payload.id) {
      return { ok: false, reason: "rejected", message: payload.message };
    }
    return { ok: true, id: payload.id };
  } catch (error) {
    return {
      ok: false,
      reason: "network",
      message: error instanceof Error ? error.message : "Network error",
    };
  }
}
