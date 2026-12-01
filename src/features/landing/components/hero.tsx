import type { CSSProperties } from "react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { EnterTitle } from "./enter-title";
import { HeroActions } from "./hero-actions";
import { HeroBand } from "./hero-band";
import { Wrap } from "./layout";

/**
 * Hero (25 Nov 2026, Fahmi and Wafiy: plain, unboxed typography; 30 Nov 2026: keep
 * "Writers Development Platform" without an AI-style pill badge; 1 Dec 2026: the secondary button
 * scrolls to the ecosystem section, there is no guest entry into the app, and signed-in readers
 * see one button into the app instead, see HeroActions).
 */
export function Hero({ copy, studio }: { copy: Dictionary["landing"]["hero"]; studio: Studio }) {
  return (
    <section aria-labelledby="hero-h" data-enter className="relative isolate">
      <Wrap className="grid justify-items-center pt-16 text-center md:pt-28">
        <p className="mb-4 text-sm font-medium tracking-wide text-ink-muted md:mb-5">
          {copy.eyebrow}
        </p>
        <EnterTitle id="hero-h" lines={copy.titleLines} className="lp-hero-title text-ink" />
        <p
          data-enter-item
          style={{ "--i": 0 } as CSSProperties}
          className="mt-6 max-w-3xl text-[17px] leading-[1.6] text-pretty text-ink-muted md:mt-7 md:text-xl md:leading-[1.5]"
        >
          {copy.lead}
        </p>
        <HeroActions copy={copy} />
      </Wrap>
      <HeroBand studio={studio} />
    </section>
  );
}

type Studio = Dictionary["landing"]["studio"];
