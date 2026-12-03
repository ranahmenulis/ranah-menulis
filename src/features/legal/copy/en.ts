import type { legal as source } from "./id";
import { guidelinesEn } from "./guidelines-en";
import { termsEn } from "./terms-en";

export const legal: typeof source = {
  backToSettings: "Back to Settings",
  backToApp: "Open Home",
  backToHome: "Back to home",
  termsDraftNotice:
    "Initial Terms of Service summary pending final legal review. Read together with the Community Guidelines.",
  guidelines: guidelinesEn,
  terms: termsEn,
};
