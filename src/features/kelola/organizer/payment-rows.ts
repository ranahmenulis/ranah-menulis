import type { Locale } from "@/lib/i18n/config";
import {
  paymentDueAt,
  paymentState,
  payableIdr,
  type PaymentState,
} from "@/features/projects/payment-model";
import { isFree } from "@/features/projects/project-model";
import { registrationFee } from "@/features/projects/registration-model";
import type { Project, Registration } from "@/features/projects/types";
import { tabsCopy } from "./copy/tabs-copy";

/** Whether registering for this project costs money, so it has payments to look at (PLT-07). */
export const takesPayment = (project: Project): boolean => !isFree(project);

export type PaymentRow = {
  userId?: string;
  state: PaymentState;
  registeredAt: number;
  dueAt: number;
  packageName?: string;
  /** Rupiah to pay; `null` when the price is only in ringgit (QRIS is IDR only). */
  amount: number | null;
  paidAt?: number;
  paidBy?: Registration["paidBy"];
};

/**
 * One payment row for a registration, or `null` when there is none. An expired hold is still a
 * row: the Organizer should see it ran out, not find it gone.
 */
export function paymentRow(
  project: Project,
  registration: Registration | undefined,
  now: number,
): PaymentRow | null {
  if (!registration || !takesPayment(project)) return null;
  return {
    ...(registration.userId ? { userId: registration.userId } : {}),
    state: paymentState(registration, now),
    registeredAt: registration.registeredAt,
    dueAt: paymentDueAt(registration),
    packageName: registration.packageName,
    amount: payableIdr(registrationFee(project, registration.packageName)),
    paidAt: registration.paidAt,
    paidBy: registration.paidBy,
  };
}

/** Payment rows for every registrant of a paid project, newest first. */
export function paymentRows(
  project: Project,
  registrations: readonly Registration[],
  now: number,
): PaymentRow[] {
  if (!takesPayment(project)) return [];
  return registrations
    .map((r) => paymentRow(project, r, now))
    .filter((row): row is PaymentRow => row !== null)
    .sort((a, b) => b.registeredAt - a.registeredAt);
}

export const paymentStateLabel: Record<PaymentState, string> = tabsCopy("id").payments.state;

/** The label of a payment state in the interface language. */
export const paymentStateText = (state: PaymentState, locale: Locale = "id"): string =>
  tabsCopy(locale).payments.state[state];
