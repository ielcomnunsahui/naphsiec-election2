import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, Vote } from "lucide-react";
import logoUrl from "@/assets/naphs-logo.png";

const sealUrl = logoUrl;

const NAV: { to: string; label: string; exact?: boolean }[] = [
  { to: "/", label: "Home", exact: true },
  { to: "/about", label: "About" },
  { to: "/department", label: "Department" },
  { to: "/leadership", label: "Leadership" },
  { to: "/library", label: "Library" },
  { to: "/research", label: "Research" },
  { to: "/events", label: "Events" },
  { to: "/newsletters", label: "Newsletters" },
  { to: "/alumni", label: "Alumni" },
  { to: "/marketplace", label: "Marketplace" },
  { to: "/constitution", label: "Constitution" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
      <div className="container-page grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <img
            src={sealUrl}
            alt="NAPHS Al-Hikmah seal"
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 rounded-full object-contain"
          />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-display text-sm font-semibold tracking-tight">
              NAPHS
            </span>
            <span className="truncate text-[10px] uppercase tracking-widest text-muted-foreground">
              Al-Hikmah University
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.exact ?? false }}
                activeProps={{ className: "text-brand" }}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <Link
            to="/elections"
            className="hidden items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:inline-flex"
          >
            <Vote className="h-4 w-4" /> Election Portal
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="container-page flex flex-col gap-1 border-t py-3 lg:hidden">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              activeOptions={{ exact: n.exact ?? false }}
              activeProps={{ className: "bg-muted text-foreground" }}
              className="rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground"
            >
              {n.label}
            </Link>
          ))}
          <Link
            to="/elections"
            onClick={() => setOpen(false)}
            className="mt-1 inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2.5 text-sm font-medium text-primary-foreground"
          >
            <Vote className="h-4 w-4" /> NAPHSIEC Election Portal
          </Link>
        </nav>
      )}
    </header>
  );
}
