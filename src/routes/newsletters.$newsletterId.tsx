import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, ExternalLink, MessageSquare, Newspaper, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHero, Section, SiteShell } from "@/components/site-shell";
import { supabase } from "@/integrations/supabase/client";
import { driveImageUrl } from "@/lib/marketplace";
import { isValidNewsletterRating } from "@/lib/newsletter-reviews";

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
  user_id: string;
  reviewer_name: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
};

export const Route = createFileRoute("/newsletters/$newsletterId")({
  head: () => ({
    meta: [
      { title: "Read a NAPHS Newsletter | Public Health Stories" },
      { name: "description", content: "Read a NAPHS Al-Hikmah newsletter issue and share your rating and feedback." },
      { property: "og:title", content: "Read a NAPHS Newsletter" },
      { property: "og:description", content: "Public health awareness, campus initiatives, and student perspectives." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NewsletterDetailPage,
});

function NewsletterDetailPage() {
  const { newsletterId } = Route.useParams();
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState<string | null>(null);
  const [reviewerName, setReviewerName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const newsletterQuery = useQuery({
    queryKey: ["public-newsletter", newsletterId],
    queryFn: async () => {
      const { data, error } = await supabase.from("newsletters").select("*").eq("id", newsletterId).maybeSingle();
      if (error) throw error;
      return data as Newsletter | null;
    },
  });
  const reviewsQuery = useQuery({
    queryKey: ["public-newsletter-reviews", newsletterId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("newsletter_reviews")
        .select("*")
        .eq("newsletter_id", newsletterId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as NewsletterReview[];
    },
  });
  const newsletter = newsletterQuery.data;
  const reviews = reviewsQuery.data ?? [];
  const ownReview = reviews.find((review) => review.user_id === userId);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active) setUserId(data.user?.id ?? null);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ownReview) return;
    setReviewerName(ownReview.reviewer_name ?? "");
    setRating(ownReview.rating);
    setComment(ownReview.comment ?? "");
  }, [ownReview]);

  async function submitReview() {
    if (!userId || !newsletter) return;
    if (!isValidNewsletterRating(rating)) {
      toast.error("Choose a rating from 1 to 5 stars.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("newsletter_reviews").upsert({
      newsletter_id: newsletter.id,
      user_id: userId,
      reviewer_name: reviewerName.trim() || null,
      rating,
      comment: comment.trim() || null,
    }, { onConflict: "newsletter_id,user_id" });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(ownReview ? "Review updated" : "Review posted");
    await queryClient.invalidateQueries({ queryKey: ["public-newsletter-reviews"] });
  }

  async function deleteReview() {
    if (!ownReview) return;
    setBusy(true);
    const { error } = await supabase.from("newsletter_reviews").delete().eq("id", ownReview.id);
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setReviewerName("");
    setRating(5);
    setComment("");
    toast.success("Review removed");
    await queryClient.invalidateQueries({ queryKey: ["public-newsletter-reviews"] });
  }

  const cover = driveImageUrl(newsletter?.cover_url);
  const articleText = newsletter?.content?.trim() || newsletter?.summary?.trim() || "";
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  return (
    <SiteShell>
      <PageHero
        eyebrow={newsletter?.edition ?? "NAPHS publication"}
        title={newsletter?.title ?? (newsletterQuery.isLoading ? "Loading newsletter…" : "Newsletter unavailable")}
        subtitle={newsletter?.published_date ? new Date(newsletter.published_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "Read the issue and share your feedback."}
      />
      <Section title="Read this issue">
        <div className="mb-6">
          <Button variant="ghost" asChild><Link to="/newsletters"><ArrowLeft />All newsletters</Link></Button>
        </div>
        {newsletterQuery.isLoading ? (
          <p className="text-sm text-muted-foreground" role="status">Loading issue…</p>
        ) : newsletterQuery.error || !newsletter ? (
          <EmptyState title="Newsletter not found" body="This issue may have been removed or the link may be incorrect." />
        ) : (
          <>
            <article className="mx-auto max-w-3xl">
              {cover && <img src={cover} alt={newsletter.title} className="mb-8 max-h-[28rem] w-full rounded-lg object-cover" referrerPolicy="no-referrer" />}
              <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-b pb-5 text-sm text-muted-foreground">
                {newsletter.edition && <span className="font-medium text-brand">{newsletter.edition}</span>}
                {newsletter.published_date && <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" />{new Date(newsletter.published_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>}
                <span className="inline-flex items-center gap-2"><Star className="h-4 w-4 fill-gold text-gold" />{average ? `${average.toFixed(1)} / 5` : "Not rated yet"} · {reviews.length} review{reviews.length === 1 ? "" : "s"}</span>
              </div>
              <div className="space-y-5 font-display text-base leading-8 text-foreground/90">
                {articleText ? articleText.split(/\n\s*\n/).map((paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 20)}`} className="whitespace-pre-line">{paragraph}</p>
                )) : (
                  <p className="text-muted-foreground">The full article will be available here when it is added by the newsletter editor.</p>
                )}
              </div>
              {newsletter.file_url && (
                <div className="mt-8">
                  <Button variant="outline" asChild><a href={newsletter.file_url} target="_blank" rel="noreferrer"><ExternalLink />Open attached edition</a></Button>
                </div>
              )}
            </article>

            <div className="mx-auto mt-14 max-w-3xl border-t pt-10">
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-brand">Reader feedback</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold">Reviews</h2>
                </div>
                <p className="inline-flex items-center gap-2 text-sm text-muted-foreground"><MessageSquare className="h-4 w-4" />{reviews.length}</p>
              </div>

              {userId ? (
                <div className="mb-8 space-y-4 border-b pb-8">
                  <p className="text-sm font-medium">{ownReview ? "Update your review" : "Share your review"}</p>
                  <div className="flex items-center gap-1" role="group" aria-label="Your rating">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Button key={value} type="button" variant="ghost" size="icon" aria-label={`${value} star${value === 1 ? "" : "s"}`} aria-pressed={rating === value} onClick={() => setRating(value)}>
                        <Star className={value <= rating ? "fill-gold text-gold" : "text-muted-foreground/40"} />
                      </Button>
                    ))}
                    <span className="ml-2 text-sm text-muted-foreground">{rating} of 5</span>
                  </div>
                  <input value={reviewerName} onChange={(event) => setReviewerName(event.target.value)} placeholder="Name to display (optional)" aria-label="Name to display" className="h-10 w-full rounded-md border bg-background px-3 text-sm sm:max-w-sm" />
                  <textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="What did you think of this issue?" aria-label="Your review" rows={4} className="w-full rounded-md border bg-background p-3 text-sm leading-6" />
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" disabled={busy} onClick={() => void submitReview()}>{busy ? "Saving…" : ownReview ? "Update review" : "Post review"}</Button>
                    {ownReview && <Button type="button" variant="outline" disabled={busy} onClick={() => void deleteReview()}><Trash2 />Remove review</Button>}
                  </div>
                </div>
              ) : (
                <p className="mb-8 border-b pb-8 text-sm text-muted-foreground">
                  <Link to="/auth" className="font-medium text-brand hover:underline">Sign in</Link> to leave a review.
                </p>
              )}

              {reviewsQuery.isLoading ? (
                <p className="text-sm text-muted-foreground" role="status">Loading reviews…</p>
              ) : reviews.length > 0 ? (
                <ul className="space-y-4">
                  {reviews.map((review) => (
                    <li key={review.id} className="border-b pb-4 last:border-b-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium">{review.reviewer_name || "Student"}</span>
                        <span className="inline-flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                          {Array.from({ length: 5 }, (_, index) => (
                            <Star key={index} className={`h-3.5 w-3.5 ${index < review.rating ? "fill-gold text-gold" : "text-muted-foreground/30"}`} />
                          ))}
                        </span>
                      </div>
                      {review.comment && <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">{review.comment}</p>}
                      <time className="mt-2 block text-xs text-muted-foreground" dateTime={review.created_at}>{new Date(review.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</time>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="py-5 text-center text-sm text-muted-foreground">
                  <Newspaper className="mx-auto mb-2 h-6 w-6 text-brand" />
                  No reviews yet. Be the first to share your thoughts.
                </div>
              )}
            </div>
          </>
        )}
      </Section>
    </SiteShell>
  );
}