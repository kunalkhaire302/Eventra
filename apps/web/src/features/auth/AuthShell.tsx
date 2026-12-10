import { CheckCircle2, Lock, Ticket } from "lucide-react";
import type { ReactNode } from "react";
import { EventraLogo } from "../../components/layout/AppHeader.js";
import { AUTH_EDITORIAL_IMAGE, AUTH_EDITORIAL_SRCSET } from "../../lib/eventImages.js";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] lg:grid lg:grid-cols-12">
      {/* Desktop editorial Midnight Pine photographic panel */}
      <aside
        aria-label="Eventra platform highlights"
        className="relative hidden flex-col justify-between overflow-hidden bg-[var(--color-midnight-pine)] p-10 text-white lg:col-span-5 lg:flex xl:p-14"
      >
        <img
          src={AUTH_EDITORIAL_IMAGE}
          srcSet={AUTH_EDITORIAL_SRCSET}
          sizes="(min-width: 1024px) 42vw, 0px"
          alt=""
          aria-hidden="true"
          width={1600}
          height={1200}
          loading="eager"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-65"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#102B25]/88 via-[#102B25]/75 to-[#0B1E1A]/90"
        />

        <div className="relative">
          <EventraLogo tone="light" showTagline />
        </div>

        <div className="relative my-auto space-y-6 py-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent-lime)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--color-midnight-pine)]">
            <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
            Atomic Ticketing
          </span>

          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white xl:text-4xl">
            Discover experiences. Book with confidence.
          </h2>

          <p className="max-w-md text-sm leading-relaxed text-white/80">
            Reserve concerts, conferences, theatre, workshops, and sporting events with real-time seat inventory and guaranteed price-snapshot tickets.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-white/90">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-lime)]"
                aria-hidden="true"
              />
              <span>Instant digital passes with verified booking references</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-lime)]"
                aria-hidden="true"
              />
              <span>Atomic seat reservations engineered against overbooking</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Lock
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-lime)]"
                aria-hidden="true"
              />
              <span>HTTP-only session protection and self-service cancellation before start</span>
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-white/60">
          Eventra • Edge-powered ticketing on Cloudflare Workers &amp; D1
        </p>
      </aside>

      {/* Main focused form column */}
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col items-center text-center lg:hidden">
            <EventraLogo showTagline />
            <p className="mt-2 text-xs text-[var(--color-fg-muted)]">
              Discover experiences. Book with confidence.
            </p>
          </div>

          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)] sm:p-8">
            <h1 className="font-display text-2xl font-extrabold text-[var(--color-fg)]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--color-fg-muted)]">{subtitle}</p>

            <div className="mt-6">{children}</div>

            <div className="mt-6 border-t border-[var(--color-border)] pt-5 text-center text-sm text-[var(--color-fg-muted)]">
              {footer}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
