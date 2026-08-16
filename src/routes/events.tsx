import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, MapPin } from "lucide-react";
import { SiteShell, PageHero, Section, EmptyState, Reveal } from "@/components/site-shell";
import { fetchList, type EventRow } from "@/lib/portal-content";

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
            {e.cover_url ? (
              <img
                src={e.cover_url}
                alt={e.title}
                loading="lazy"
                className="h-40 w-full object-cover"
              />
            ) : null}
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
