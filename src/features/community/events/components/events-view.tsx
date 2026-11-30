"use client";

import { Bunting } from "@/components/illustrations/event-art";
import { ButtonLink } from "@/components/ui/button";
import { ErrorBanner, RetryButton } from "@/components/ui/states";
import { DISCOVER_HREF } from "@/features/app-shell/nav";
import { format, useLocale, useT } from "@/lib/i18n/provider";
import { CommunityEmpty } from "../../components/community-empty";
import { CommunityFrame } from "../../components/community-frame";
import { PageHero } from "@/components/ui/page-hero";
import { eventState, formatEventTime, type WritingEvent } from "../event-model";
import { refreshEvents } from "../event-store";

export function EventsError() {
  const t = useT().events.list;
  return <ErrorBanner action={<RetryButton onClick={refreshEvents} />}>{t.loadError}</ErrorBanner>;
}

export function EventSummary({ event, now }: { event: WritingEvent; now: number }) {
  const t = useT().events;
  const locale = useLocale();
  return (
    <p className="text-sm wrap-anywhere text-ink-muted">
      {t.status[eventState(event, now)]} · {formatEventTime(event.startsAt, event.zone, locale)} ·{" "}
      {format(t.list.participants, { count: String(event.participants.length) })}
    </p>
  );
}

/**
 * The Event section is hidden from Community tabs for now (FB-3011-03); direct visits to /event
 * see a clear coming-soon state.
 */
export function EventsView() {
  const t = useT().events.list;
  return (
    <CommunityFrame>
      <PageHero titleId="events-title" title={t.title} body={t.hero.body} art={Bunting} />
      <CommunityEmpty
        card
        action={
          <ButtonLink variant="secondary" href={DISCOVER_HREF}>
            {t.toSpace}
          </ButtonLink>
        }
      >
        <span className="block font-semibold text-ink">{t.comingSoonTitle}</span>
        <span>{t.comingSoonBody}</span>
      </CommunityEmpty>
    </CommunityFrame>
  );
}
