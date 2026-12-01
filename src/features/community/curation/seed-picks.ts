import { showsSampleContent } from "../sample-content";

/**
 * The Editor's Picks of an untouched device (BR-COM-05): none. The sample picks pointed at sample
 * posts, which were taken out of Community (FB-0112-12).
 * Tests still start from the old sample picks (sample-content.ts). Once an Administrator saves a
 * list, even an empty one, it wins over these.
 */
export const SEED_PICK_IDS: readonly string[] = showsSampleContent()
  ? [
      "hujan-pertama-bulan-november",
      "jam-dinding-kedai-kopi-ah-seng",
      "resep-yang-tidak-pernah-ditulis",
      "pasar-malam-selepas-hujan",
    ]
  : [];
