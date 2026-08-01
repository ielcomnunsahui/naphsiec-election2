import { Link } from "@tanstack/react-router";
import { Mail, Phone, MapPin } from "lucide-react";
import logoAsset from "@/assets/naphs-logo.png.asset.json";

const sealUrl = logoAsset.url;
import { NAPHS } from "@/data/naphs-content";

export function SiteFooter() {
  return (
    <footer className="border-t bg-primary text-primary-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <img
              src={sealUrl}
              alt="NAPHS seal"
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-full object-contain"
            />
            <div className="min-w-0">
              <p className="font-display text-base font-semibold">NAPHS</p>
              <p className="text-xs text-primary-foreground/70">{NAPHS.chapter}</p>
            </div>
          </div>
          <p className="mt-5 max-w-md text-sm text-primary-foreground/75">{NAPHS.tagline}</p>
          <ul className="mt-6 space-y-2 text-sm text-primary-foreground/75">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0" /> {NAPHS.email}
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0" /> {NAPHS.phone}
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" /> Al-Hikmah University, Ilorin, Kwara State
            </li>
          </ul>
        </div>

        <FooterCol
          title="Association"
          links={[
            { to: "/about", label: "About NAPHS" },
            { to: "/department", label: "Department" },
            { to: "/leadership", label: "Leadership" },
            { to: "/constitution", label: "Constitution" },
          ]}
        />
        <FooterCol
          title="Portals"
          links={[
            { to: "/elections", label: "NAPHSIEC Election Portal" },
            { to: "/dashboard", label: "Student Dashboard" },
          ]}
        />
      </div>
      <div className="border-t border-primary-foreground/15 py-6">
        <p className="container-page text-center text-xs text-primary-foreground/60">
          &copy; {new Date().getFullYear()} {NAPHS.name} · {NAPHS.chapter}
        </p>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { to: string; label: string }[];
}) {
  return (
    <div>
      <p className="font-display text-xs font-semibold uppercase tracking-widest text-primary-foreground/60">
        {title}
      </p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.to}>
            <Link
              to={l.to}
              className="text-sm text-primary-foreground/80 transition-colors hover:text-primary-foreground"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
