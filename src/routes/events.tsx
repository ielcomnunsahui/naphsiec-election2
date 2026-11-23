import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { SiteShell, PageHero, Section, EmptyState, Reveal } from "@/components/site-shell";
import { fetchList, type EventRow } from "@/lib/portal-content";
import { driveImageUrl } from "@/lib/marketplace";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events & Activities — NAPHS Al-Hikmah" },
      {
        name: "description",
        content:
          "Public health week, outreaches, seminars and general meetings organised by NAPHS Al-Hikmah University Chapter.",
      },
      { property: "og:title", content: "NAPHS Events & Activities" },
      {
        property: "og:description",
        content: "Outreaches, seminars, congresses and public health week activities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EventsPage,
});

function EventsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["events-all"],
    queryFn: () => fetchList<EventRow>("events", "start_at", false, 300),
  });
  const now = Date.now();
  const items = data ?? [];
  const upcoming = items.filter((e) => e.start_at && new Date(e.start_at).getTime() >= now);
  const past = items.filter((e) => !e.start_at || new Date(e.start_at).getTime() < now);

  return (
    <SiteShell>
      <PageHero
        eyebrow="Events"
        title="Our activities and calendar"
        subtitle="From community outreaches to academic seminars — everything the association is doing this session."
      />

      <Section title="Upcoming" description="Mark your calendar.">
        {upcoming.length > 0 ? (
          <EventGrid items={upcoming} />
        ) : (
          <EmptyState
            title="No upcoming events"
            body="New events published by the executive administration will be listed here."
          />
        )}
      </Section>

      <Section muted title="Past events" description="A record of what we have done.">
        {past.length > 0 ? (
          <EventGrid items={past} />
        ) : (
          !isLoading && <EmptyState title="Nothing archived yet" body="Past activities will appear here." />
        )}
      </Section>
    </SiteShell>
  );
}

function EventGrid({ items }: { items: EventRow[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {items.map((e, i) => (
        <Reveal key={e.id} delay={Math.min(i, 6) * 0.05}>
          <article className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-soft">
            <EventGallery event={e} />
            <div className="flex flex-1 flex-col p-6">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5 text-brand" />
              {e.start_at
                ? new Date(e.start_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "Date to be announced"}
              {e.category && <span className="truncate">· {e.category}</span>}
            </div>
            <h3 className="mt-3 font-display text-base font-semibold leading-snug">{e.title}</h3>
            {e.description && (
              <p className="mt-2 text-sm text-muted-foreground">{e.description}</p>
            )}
            {e.venue && (
              <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" /> {e.venue}
              </p>
            )}
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

function EventGallery({ event }: { event: EventRow }) {
  const photos = Array.isArray(event.image_urls)
    ? event.image_urls.filter((url): url is string => typeof url === "string" && url.trim().length > 0)
    : [];
  const images = photos.length > 0 ? photos : event.cover_url ? [event.cover_url] : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  if (images.length === 0) return null;

  const select = (next: number) => {
    setActiveIndex(next);
    setFailed(false);
  };
  const current = images[activeIndex] ?? images[0];

  return (
    <div className="relative bg-muted">
      {failed ? (
        <div className="flex aspect-[16/8] items-center justify-center px-4 text-center text-sm text-muted-foreground">
          Image unavailable. Check that the Google Drive file is shared with anyone who has the link.
        </div>
      ) : (
        <img
          src={driveImageUrl(current) ?? current}
          alt={`${event.title} — image ${activeIndex + 1}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="aspect-[16/8] w-full object-cover"
        />
      )}
      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous event image"
            onClick={() => select((activeIndex - 1 + images.length) % images.length)}
            className="absolute left-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-foreground shadow"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next event image"
            onClick={() => select((activeIndex + 1) % images.length)}
            className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-foreground shadow"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <span className="absolute bottom-2 right-2 rounded bg-background/90 px-2 py-1 text-xs text-foreground">
            {activeIndex + 1} / {images.length}
          </span>
        </>
      )}
    </div>
  );
}
