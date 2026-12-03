import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, MessageSquare, Newspaper, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHero, Reveal, Section, SiteShell } from "@/components/site-shell";
import { supabase } from "@/integrations/supabase/client";
import { driveImageUrl } from "@/lib/marketplace";

type Newsletter = {
  id: string;
  title: string;
  edition: string | null;
  published_date: string | null;
  summary: string | null;
  file_url: string | null;
  cover_url: string | null;
  content: string | null;
};

type NewsletterReview = {
  id: string;
  newsletter_id: string;
  rating: number;
};

export const Route = createFileRoute("/newsletters")({
  head: () => ({
    meta: [
      { title: "NAPHS Newsletters | Public Health Stories & Updates" },
      { name: "description", content: "Read NAPHS Al-Hikmah newsletters, public health awareness editions, and student stories." },
      { property: "og:title", content: "NAPHS Newsletters" },
      { property: "og:description", content: "Public health updates and student stories from NAPHS Al-Hikmah." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NewslettersPage,
});

function NewslettersPage() {
  const { data: newsletters, isLoading, error } = useQuery({
    queryKey: ["public-newsletters"],
    queryFn: async () => {
      const { data, error: queryError } = await supabase
        .from("newsletters")
        .select("*")
        .order("published_date", { ascending: false });
      if (queryError) throw queryError;
      return (data ?? []) as Newsletter[];
    },
  });
  const { data: reviews } = useQuery({
    queryKey: ["public-newsletter-reviews"],
    queryFn: async () => {
      const { data, error: queryError } = await supabase
        .from("newsletter_reviews")
        .select("id, newsletter_id, rating");
      if (queryError) throw queryError;
      return (data ?? []) as NewsletterReview[];
    },
  });

  return (
    <SiteShell>
      <PageHero
        eyebrow="NAPHS publications"
        title="Newsletters"
        subtitle="Health awareness, campus initiatives, and student perspectives from each edition."
      />
      <Section title="Browse editions" description="Open an issue to read it and share your review.">
        {isLoading ? (
          <p className="text-sm text-muted-foreground" role="status">Loading newsletters…</p>
        ) : error ? (
          <EmptyState title="Newsletters could not be loaded" body="Please try again in a moment." />
        ) : newsletters && newsletters.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {newsletters.map((newsletter, index) => {
              const cover = driveImageUrl(newsletter.cover_url);
              const issueReviews = (reviews ?? []).filter((review) => review.newsletter_id === newsletter.id);
              const average = issueReviews.length
                ? issueReviews.reduce((sum, review) => sum + review.rating, 0) / issueReviews.length
                : 0;
              return (
                <Reveal key={newsletter.id} delay={Math.min(index, 6) * 0.05}>
                  <article className="flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-colors hover:border-brand/40">
                    <Link
                      to="/newsletters/$newsletterId"
                      params={{ newsletterId: newsletter.id }}
                      aria-label={`Read ${newsletter.title}`}
                      className="group flex h-full flex-col"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                        {cover ? (
                          <img src={cover} alt={newsletter.title} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        ) : (
                          <div className="grid h-full w-full place-items-center bg-brand/10"><Newspaper className="h-12 w-12 text-brand" /></div>
                        )}
                        {newsletter.edition && <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium">{newsletter.edition}</span>}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                          {newsletter.published_date && (
                            <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />{new Date(newsletter.published_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>
                          )}
                          <span className="inline-flex items-center gap-1.5"><MessageSquare className="h-3.5 w-3.5" />{issueReviews.length} review{issueReviews.length === 1 ? "" : "s"}</span>
                        </div>
                        <h2 className="mt-3 font-display text-xl font-semibold leading-snug group-hover:text-brand">{newsletter.title}</h2>
                        {newsletter.summary && <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{newsletter.summary}</p>}
                        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Star className="h-4 w-4 fill-gold text-gold" />
                            {average ? `${average.toFixed(1)} / 5` : "Not rated yet"}
                          </span>
                          <Button variant="outline" size="sm" tabIndex={-1}>Read issue</Button>
                        </div>
                      </div>
                    </Link>
                  </article>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <EmptyState title="No newsletters yet" body="New editions published by the executive administration will appear here." />
        )}
      </Section>
    </SiteShell>
  );
}