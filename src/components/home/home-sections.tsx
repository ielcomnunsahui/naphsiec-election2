import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight, ArrowUpRight, BookOpen, CalendarDays, FlaskConical, GraduationCap,
  MapPin, Newspaper, ShoppingBag, Shield, Timer, Users, Vote, Building2, ExternalLink,
} from "lucide-react";
import { driveImageUrl } from "@/lib/marketplace";
import { academicSessionLabel } from "@/data/naphs-content";
import { nextSessionRollover, countdownParts } from "@/lib/session-countdown";
import type { EventRow, ExecutiveRow, NewsletterRow } from "@/lib/portal-content";

type Icon = ComponentType<{ className?: string }>;

function Header({ badge, icon: I, title, accent, body, center = true }: {
  badge: string; icon?: Icon; title: string; accent?: string; body?: string; center?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={center ? "mx-auto mb-12 max-w-3xl text-center" : "max-w-2xl"}
    >
      <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-2 text-sm font-semibold text-brand">
        {I && <I className="h-4 w-4" />} {badge}
      </span>
      <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
        {title} {accent && <span className="text-brand">{accent}</span>}
      </h2>
      {body && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{body}</p>}
    </motion.div>
  );
}

function HoverArrow() {
  return (
    <span className="absolute bottom-4 right-4 grid h-9 w-9 translate-y-2 place-items-center rounded-full bg-primary-foreground text-home-hero-solid opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
      <ArrowUpRight className="h-4 w-4" />
    </span>
  );
}

function OutlineLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2 rounded-full border bg-background px-7 py-3 text-sm font-semibold transition-colors hover:border-brand/40 hover:bg-accent">
      {children} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

export function IntroSection() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 md:py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="space-y-6 text-center">
        <h2 className="font-display text-3xl font-bold leading-tight tracking-tight md:text-4xl">
          Your gateway to academic excellence, community, and public health impact.
        </h2>
        <p className="mx-auto max-w-3xl text-lg leading-relaxed text-muted-foreground">
          From research and course materials to events, elections and the student marketplace — NAPHS Digital brings
          everything you need to thrive as a public health student into one unified platform.
        </p>
      </motion.div>
    </section>
  );
}

const FEATURES: { icon: Icon; title: string; description: string; to: string; tone: string }[] = [
  { icon: BookOpen, title: "E-Library", description: "Lecture notes, slides and past questions for every level.", to: "/library", tone: "from-brand/80 to-home-hero-solid" },
  { icon: FlaskConical, title: "Research Hub", description: "Final-year projects, seminar papers and publications.", to: "/research", tone: "from-primary to-home-hero-solid" },
  { icon: CalendarDays, title: "Events", description: "Outreaches, seminars, congresses and Public Health Week.", to: "/events", tone: "from-gold/70 to-home-hero-solid" },
  { icon: ShoppingBag, title: "Marketplace", description: "Textbooks, bags and essentials from fellow students.", to: "/marketplace", tone: "from-brand-glow/70 to-home-hero-solid" },
  { icon: Vote, title: "NAPHSIEC Elections", description: "Credible, auditable electronic voting for the association.", to: "/elections", tone: "from-primary/90 to-brand/70" },
  { icon: Newspaper, title: "Newsletters", description: "Association bulletins, editions and success stories.", to: "/alumni", tone: "from-home-accent/60 to-home-hero-solid" },
  { icon: Users, title: "Leadership", description: "Executive, legislative and electoral councils.", to: "/leadership", tone: "from-brand to-primary" },
  { icon: GraduationCap, title: "Alumni Network", description: "Graduates making impact across public health.", to: "/alumni", tone: "from-gold/60 to-primary" },
];

export function FeaturesSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container-page">
        <Header badge="Platform Features" title="Everything You Need to" accent="Succeed in Public Health"
          body="Our digital platform brings together the tools and resources that support your journey from student to public health professional." />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.06 }}>
              <Link to={f.to} className="overlay-card group aspect-[3/2] transition-transform duration-300 hover:-translate-y-1">
                <div className={`absolute inset-0 bg-gradient-to-br ${f.tone} transition-transform duration-700 group-hover:scale-110`} />
                <f.icon className="absolute -right-4 -top-4 h-32 w-32 text-primary-foreground/10" />
                <div className="overlay-gradient" />
                <div className="overlay-content">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-primary-foreground/30 bg-primary-foreground/20 backdrop-blur-md">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <div className="pr-10">
                    <h3 className="mb-1 font-display text-lg font-bold tracking-tight">{f.title}</h3>
                    <p className="line-clamp-2 text-xs leading-relaxed text-primary-foreground/75">{f.description}</p>
                  </div>
                </div>
                <HoverArrow />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0]).join("");
}

export function ExecutivesPreview({ excos, sessionLabel }: { excos: ExecutiveRow[] | undefined; sessionLabel: string }) {
  const list = (excos ?? []).slice(0, 4);
  return (
    <section className="py-16 md:py-24">
      <div className="container-page">
        <Header badge="Leadership Team" icon={Shield} title="Meet Your" accent="Executive Council"
          body={`Dedicated leaders advancing public health education and student welfare — ${sessionLabel} session.`} />
        {list.length > 0 ? (
          <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
            {list.map((e, i) => (
              <motion.div key={e.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}>
                <Link to="/leadership" className="overlay-card group aspect-[3/4]">
                  {e.photo_url ? (
                    <img src={driveImageUrl(e.photo_url) ?? e.photo_url} alt={`${e.full_name}, ${e.role_title}`} loading="lazy" referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  ) : (
                    <div className="grid h-full w-full place-items-center bg-gradient-to-br from-brand/60 to-primary">
                      <span className="font-display text-5xl font-bold text-primary-foreground/50">{initials(e.full_name)}</span>
                    </div>
                  )}
                  <div className="overlay-gradient" />
                  <div className="overlay-content">
                    <div><span className="tag-badge">{e.role_title}</span></div>
                    <div className="pr-10">
                      <h3 className="mb-1 font-display text-lg font-bold tracking-tight">{e.full_name}</h3>
                      <p className="flex items-center gap-1.5 text-xs text-primary-foreground/70">
                        <CalendarDays className="h-3 w-3" /> {e.session_label ?? sessionLabel} session
                      </p>
                    </div>
                  </div>
                  <HoverArrow />
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <Empty body="Executive profiles will appear here once published by the Executive Administration." />
        )}
        <div className="text-center"><OutlineLink to="/leadership">View Full Team</OutlineLink></div>
      </div>
    </section>
  );
}

export function SessionCountdown() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const target = nextSessionRollover(now ?? new Date());
  const parts = now ? countdownParts(target, now) : null;
  const sessionLabel = academicSessionLabel(now ?? new Date());
  const units = [
    { k: "days", l: "Days" }, { k: "hours", l: "Hours" }, { k: "minutes", l: "Minutes" }, { k: "seconds", l: "Seconds" },
  ] as const;
  return (
    <section className="px-3 py-8 sm:px-4 md:px-6">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="container-page overflow-hidden rounded-[2rem] bg-home-hero px-6 py-12 text-primary-foreground shadow-elevated md:px-12">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
          <div>
            <span className="tag-badge gap-1.5"><Timer className="h-3.5 w-3.5" /> Session countdown</span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-4xl">
              The <span className="text-home-accent">{sessionLabel}</span> session ends on 31st December.
            </h2>
            <p className="mt-3 max-w-xl text-primary-foreground/75">
              NAPHS Digital moves to the next academic session automatically on{" "}
              {target.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.
            </p>
          </div>
          <div className="grid grid-cols-4 gap-2 sm:gap-3" aria-live="off">
            {units.map((u) => (
              <div key={u.k} className="min-w-16 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 px-3 py-4 text-center backdrop-blur sm:min-w-20">
                <p className="font-display text-2xl font-bold tabular-nums sm:text-4xl">
                  {parts ? String(parts[u.k]).padStart(2, "0") : "--"}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-primary-foreground/65 sm:text-xs">{u.l}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function eventImage(e: EventRow) {
  const first = Array.isArray(e.image_urls) ? e.image_urls.find((u) => typeof u === "string" && u.trim()) : undefined;
  const src = first ?? e.cover_url;
  return src ? driveImageUrl(src) ?? src : null;
}

export function EventsPreview({ events }: { events: EventRow[] | undefined }) {
  const now = Date.now();
  const all = events ?? [];
  const upcoming = all.filter((e) => e.start_at && new Date(e.start_at).getTime() >= now)
    .sort((a, b) => new Date(a.start_at!).getTime() - new Date(b.start_at!).getTime());
  const list = (upcoming.length > 0 ? upcoming : all).slice(0, 3);
  return (
    <section className="bg-muted/40 py-16 md:py-24">
      <div className="container-page">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <Header center={false} badge={upcoming.length > 0 ? "Upcoming Events" : "Recent Events"} icon={CalendarDays} title="Don't Miss Out"
            body="Join our outreaches, seminars and conferences designed to enrich your public health journey." />
          <OutlineLink to="/events">View All Events</OutlineLink>
        </div>
        {list.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-3">
            {list.map((e, i) => {
              const img = eventImage(e);
              const d = e.start_at ? new Date(e.start_at) : null;
              return (
                <motion.div key={e.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}>
                  <Link to="/events" className="overlay-card group aspect-[3/2]">
                    {img ? (
                      <img src={img} alt={e.title} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    ) : (
                      <div className="grid h-full w-full place-items-center bg-gradient-to-br from-brand/50 to-primary">
                        <CalendarDays className="h-16 w-16 text-primary-foreground/30" />
                      </div>
                    )}
                    <div className="overlay-gradient" />
                    <div className="overlay-content">
                      <div className="flex items-start justify-between gap-2">
                        <span className="tag-badge">{d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "Date TBA"}</span>
                        {d && <span className="tag-badge">{d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" })}</span>}
                      </div>
                      <div className="pr-10">
                        <h3 className="mb-2 line-clamp-2 font-display text-xl font-bold tracking-tight">{e.title}</h3>
                        {e.venue && <p className="flex items-center gap-1.5 text-xs text-primary-foreground/70"><MapPin className="h-3 w-3" /><span className="line-clamp-1">{e.venue}</span></p>}
                      </div>
                    </div>
                    <HoverArrow />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <Empty body="No events at the moment — check back soon for new outreaches and seminars." />
        )}
      </div>
    </section>
  );
}

type Newsletter = NewsletterRow & { cover_url?: string | null };

export function NewsletterPreview({ newsletters }: { newsletters: Newsletter[] | undefined }) {
  const list = newsletters ?? [];
  if (list.length === 0) return null;
  const [featured, ...rest] = list;
  const date = (s: string | null) => (s ? new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null);
  const cover = (n: Newsletter) => (n.cover_url ? driveImageUrl(n.cover_url) ?? n.cover_url : null);
  return (
    <section className="py-16 md:py-24">
      <div className="container-page">
        <Header badge="News & Updates" title="Latest" accent="Newsletters" body="Association bulletins and editions published by the NAPHS executives." />
        <div className="grid gap-5 lg:grid-cols-2">
          {featured && (
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <Link to="/newsletters/$newsletterId" params={{ newsletterId: featured.id }} className="overlay-card group h-full min-h-[400px]">
                {cover(featured) ? (
                  <img src={cover(featured)!} alt={featured.title} loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-brand/60 to-primary" />
                )}
                <div className="overlay-gradient" />
                <div className="overlay-content !p-6">
                  <div className="flex gap-2">
                    <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-gold-foreground">Latest edition</span>
                    {featured.edition && <span className="tag-badge">{featured.edition}</span>}
                  </div>
                  <div className="pr-12">
                    {date(featured.published_date) && <p className="mb-2 text-xs text-primary-foreground/60">{date(featured.published_date)}</p>}
                    <h3 className="mb-2 font-display text-2xl font-bold leading-tight tracking-tight md:text-3xl">{featured.title}</h3>
                    {featured.summary && <p className="line-clamp-2 text-sm text-primary-foreground/75">{featured.summary}</p>}
                  </div>
                </div>
                <HoverArrow />
              </Link>
            </motion.div>
          )}
          <div className="grid content-start gap-4">
            {rest.slice(0, 3).map((n, i) => (
              <motion.div key={n.id}
                initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="group rounded-2xl border bg-card transition-all hover:border-brand/30 hover:shadow-soft">
                <Link to="/newsletters/$newsletterId" params={{ newsletterId: n.id }} className="flex gap-4 p-4">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-brand/10">
                    {cover(n) ? <img src={cover(n)!} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      : <div className="grid h-full w-full place-items-center"><Newspaper className="h-8 w-8 text-brand" /></div>}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-center">
                    {n.edition && <span className="mb-2 w-fit rounded-full border px-2.5 py-0.5 text-xs">{n.edition}</span>}
                    <h4 className="line-clamp-2 font-semibold tracking-tight transition-colors group-hover:text-brand">{n.title}</h4>
                    {date(n.published_date) && <p className="mt-1 text-xs text-muted-foreground">{date(n.published_date)}</p>}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
        <div className="mt-10 text-center"><OutlineLink to="/newsletters">See All Newsletters</OutlineLink></div>
      </div>
    </section>
  );
}

const QUICK: { to: string; title: string; description: string; icon: Icon }[] = [
  { to: "/elections", title: "NAPHSIEC Election Portal", description: "Vote and view published results", icon: Vote },
  { to: "/dashboard", title: "Student Dashboard", description: "Your account and resources", icon: GraduationCap },
  { to: "/library", title: "Digital Library", description: "Course materials by level", icon: BookOpen },
  { to: "/department", title: "Department & Staff", description: "Programme and faculty", icon: Building2 },
  { to: "/constitution", title: "Constitution", description: "Rules guiding the association", icon: Shield },
];

export function OfficialLinks() {
  return (
    <section className="bg-muted/40 py-16 md:py-24">
      <div className="container-page">
        <Header badge="Quick Access" title="Portals & Resources" body="Jump straight into the parts of NAPHS Digital you use most." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {QUICK.map((q, i) => (
            <motion.div key={q.to} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
              <Link to={q.to} className="overlay-card group aspect-[4/3]">
                <div className="absolute inset-0 bg-gradient-to-br from-brand/70 via-primary to-home-hero-solid transition-transform duration-500 group-hover:scale-110" />
                <div className="overlay-content !p-3">
                  <span className="grid h-8 w-8 place-items-center rounded-lg border border-primary-foreground/30 bg-primary-foreground/20"><q.icon className="h-4 w-4" /></span>
                  <div className="pr-6">
                    <h3 className="mb-0.5 flex items-center gap-1 text-xs font-bold">{q.title} <ExternalLink className="h-2.5 w-2.5 opacity-60" /></h3>
                    <p className="line-clamp-1 text-[10px] text-primary-foreground/65">{q.description}</p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CTASection() {
  return (
    <section className="px-3 pb-16 pt-8 sm:px-4 md:px-6">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="container-page rounded-[2rem] bg-home-hero px-6 py-14 text-center text-primary-foreground shadow-elevated">
        <h2 className="font-display text-3xl font-bold tracking-tight md:text-5xl">
          Ready to join <span className="text-home-accent">NAPHS Digital?</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-primary-foreground/75">
          Create your account to access the library, research repository, elections and everything the association offers.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/auth" search={{ mode: "register" }} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-foreground px-7 py-3 text-sm font-semibold text-home-hero-solid transition-transform hover:-translate-y-0.5">
            Join NAPHS <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/auth" search={{ mode: "login" }} className="inline-flex items-center justify-center rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-7 py-3 text-sm font-semibold hover:bg-primary-foreground/15">
            Sign in
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

function Empty({ body }: { body: string }) {
  return (
    <div className="mb-10 rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
      <p className="text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
