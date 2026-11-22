import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { MessageCircle, Phone, Mail, MapPin, Search, Star, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteShell, PageHero, Section, EmptyState, Reveal } from "@/components/site-shell";
import { driveImageUrl, discountedPrice, formatNaira } from "@/lib/marketplace";

type Item = {
  id: string; title: string; category: string | null; condition: string | null; format: string | null;
  description: string | null; price: number; discount_percent: number; image_url: string | null;
  seller_name: string | null; contact_phone: string | null; contact_whatsapp: string | null;
  contact_email: string | null; location: string | null; is_available: boolean;
};
type Review = { id: string; item_id: string; user_id: string; reviewer_name: string | null; rating: number; comment: string | null; created_at: string };

export const Route = createFileRoute("/marketplace")({
  head: () => ({
    meta: [
      { title: "Student Marketplace — NAPHS Al-Hikmah" },
      { name: "description", content: "Buy used and new textbooks, school bags, perfumes and more from the NAPHS student marketplace." },
      { property: "og:title", content: "NAPHS Student Marketplace" },
      { property: "og:description", content: "Affordable textbooks, bags and essentials for public health students." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MarketplacePage,
});

function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${size} ${n <= Math.round(value) ? "fill-gold text-gold" : "text-muted-foreground/40"}`} />
      ))}
    </span>
  );
}

function MarketplacePage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [open, setOpen] = useState<Item | null>(null);
  const items = useQuery({
    queryKey: ["marketplace-items"],
    queryFn: async () => {
      const { data } = await supabase.from("marketplace_items").select("*").order("created_at", { ascending: false });
      return (data ?? []) as unknown as Item[];
    },
  });
  const reviews = useQuery({
    queryKey: ["marketplace-reviews"],
    queryFn: async () => {
      const { data } = await supabase.from("marketplace_reviews").select("*").order("created_at", { ascending: false });
      return (data ?? []) as Review[];
    },
  });

  const all = items.data ?? [];
  const cats = Array.from(new Set(all.map((i) => i.category).filter(Boolean))) as string[];
  const list = all.filter((i) => {
    const hay = `${i.title} ${i.category ?? ""} ${i.description ?? ""}`.toLowerCase();
    return (cat === "all" || i.category === cat) && hay.includes(q.toLowerCase());
  });
  const byItem = (id: string) => (reviews.data ?? []).filter((r) => r.item_id === id);

  return (
    <SiteShell>
      <PageHero eyebrow="Student marketplace" title="Books, bags and essentials" subtitle="Used and new textbooks (soft and hard copies), school bags, perfumes and more — contact the seller directly to buy." />
      <Section title="Browse items" description={`${list.length} item(s) listed.`}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search items" aria-label="Search marketplace"
              className="h-11 w-full rounded-md border bg-card pl-9 pr-3 text-sm outline-none focus:border-brand" />
          </label>
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category"
            className="h-11 rounded-md border bg-card px-3 text-sm outline-none focus:border-brand">
            <option value="all">All categories</option>
            {cats.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((i, idx) => {
            const rs = byItem(i.id);
            const avg = rs.length ? rs.reduce((s, r) => s + r.rating, 0) / rs.length : 0;
            const img = driveImageUrl(i.image_url);
            return (
              <Reveal key={i.id} delay={Math.min(idx, 6) * 0.05}>
                <button type="button" onClick={() => setOpen(i)}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-card text-left shadow-soft transition hover:-translate-y-0.5">
                  <div className="relative aspect-[4/3] bg-muted">
                    {img && <img src={img} alt={i.title} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />}
                    {i.discount_percent > 0 && (
                      <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-gold-foreground">-{Number(i.discount_percent)}%</span>
                    )}
                    {!i.is_available && (
                      <span className="absolute right-3 top-3 rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-destructive-foreground">Sold out</span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Tag className="h-3.5 w-3.5 text-brand" />
                      {[i.category, i.condition, i.format].filter(Boolean).join(" · ") || "Item"}
                    </div>
                    <h3 className="mt-2 font-display text-base font-semibold leading-snug">{i.title}</h3>
                    <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><Stars value={avg} size="h-3.5 w-3.5" />({rs.length})</div>
                    <Price item={i} />
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
        {!items.isLoading && list.length === 0 && (
          <div className="mt-8"><EmptyState title="No items yet" body="New items are added by the executive administration. Check back soon." /></div>
        )}
      </Section>
      {open && <ItemDialog item={open} reviews={byItem(open.id)} onClose={() => setOpen(null)} />}
    </SiteShell>
  );
}

function Price({ item }: { item: Item }) {
  const final = discountedPrice(Number(item.price), Number(item.discount_percent));
  return (
    <div className="mt-auto flex items-baseline gap-2 pt-3">
      <span className="font-display text-lg font-semibold text-brand">{formatNaira(final)}</span>
      {final < Number(item.price) && <span className="text-sm text-muted-foreground line-through">{formatNaira(Number(item.price))}</span>}
    </div>
  );
}

function ItemDialog({ item, reviews, onClose }: { item: Item; reviews: Review[]; onClose: () => void }) {
  const qc = useQueryClient();
  const [userId, setUserId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null)); }, []);
  const img = driveImageUrl(item.image_url);
  const wa = item.contact_whatsapp?.replace(/\D/g, "");
  const msg = encodeURIComponent(`Hello, I'm interested in "${item.title}" on the NAPHS marketplace.`);

  async function submit() {
    if (!userId) return;
    setBusy(true);
    const { error } = await supabase.from("marketplace_reviews").insert({ item_id: item.id, user_id: userId, reviewer_name: name || null, rating, comment: comment || null });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Review posted");
    setComment("");
    qc.invalidateQueries({ queryKey: ["marketplace-reviews"] });
  }
  async function remove(id: string) {
    await supabase.from("marketplace_reviews").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["marketplace-reviews"] });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-label={item.title} onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-card shadow-xl sm:rounded-2xl">
        <div className="grid gap-0 md:grid-cols-2">
          <div className="relative aspect-square bg-muted md:aspect-auto">
            {img && <img src={img} alt={item.title} referrerPolicy="no-referrer" className="h-full w-full object-cover" />}
          </div>
          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">{item.title}</h2>
              <button onClick={onClose} aria-label="Close" className="rounded-md p-1 hover:bg-muted"><X className="h-5 w-5" /></button>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{[item.category, item.condition, item.format].filter(Boolean).join(" · ")}</p>
            <Price item={item} />
            {item.description && <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{item.description}</p>}
            <div className="mt-4 space-y-2 rounded-xl border p-3 text-sm">
              <p className="font-medium">{item.seller_name || "Seller"}</p>
              {item.location && <p className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4" />{item.location}</p>}
              <div className="flex flex-wrap gap-2 pt-1">
                {wa && <a href={`https://wa.me/${wa}?text=${msg}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-xs font-medium text-brand-foreground"><MessageCircle className="h-4 w-4" />WhatsApp</a>}
                {item.contact_phone && <a href={`tel:${item.contact_phone}`} className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium"><Phone className="h-4 w-4" />Call</a>}
                {item.contact_email && <a href={`mailto:${item.contact_email}?subject=${encodeURIComponent(item.title)}`} className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium"><Mail className="h-4 w-4" />Email</a>}
              </div>
            </div>
          </div>
        </div>
        <div className="border-t p-5">
          <h3 className="font-display text-base font-semibold">Reviews ({reviews.length})</h3>
          {userId ? (
            <div className="mt-3 space-y-2 rounded-xl border p-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" aria-label={`${n} stars`} onClick={() => setRating(n)}>
                    <Star className={`h-5 w-5 ${n <= rating ? "fill-gold text-gold" : "text-muted-foreground/40"}`} />
                  </button>
                ))}
              </div>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name (optional)" className="h-10 w-full rounded-md border bg-background px-3 text-sm" />
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience" rows={3} className="w-full rounded-md border bg-background p-3 text-sm" />
              <button disabled={busy} onClick={submit} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">Post review</button>
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground"><Link to="/auth" className="font-medium text-brand hover:underline">Sign in</Link> to leave a review.</p>
          )}
          <ul className="mt-4 space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-xl bg-muted/50 p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{r.reviewer_name || "Student"}</span>
                  <Stars value={r.rating} size="h-3.5 w-3.5" />
                </div>
                {r.comment && <p className="mt-1 text-muted-foreground">{r.comment}</p>}
                {r.user_id === userId && <button onClick={() => remove(r.id)} className="mt-1 text-xs text-destructive hover:underline">Delete</button>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
