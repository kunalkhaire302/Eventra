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
      {/* Desktop editorial Velvet Noir photographic wing */}
      <aside
        aria-label="Eventra editorial introduction"
        className="relative hidden flex-col justify-between overflow-hidden bg-[var(--color-velvet)] p-12 text-[var(--color-dark-fg)] lg:col-span-7 lg:flex xl:p-16"
      >
        <img
          src={AUTH_EDITORIAL_IMAGE}
          srcSet={AUTH_EDITORIAL_SRCSET}
          sizes="(min-width: 1024px) 58vw, 0px"
          alt=""
          aria-hidden="true"
          width={1600}
          height={1200}
          loading="eager"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#151218] via-[#151218]/65 to-[#151218]/80"
        />

        <div className="relative flex items-center justify-between border-b border-[var(--color-dark-border)]/70 pb-5">
          <EventraLogo tone="light" showTagline />
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-champagne)]">
            Edition 03 · Velvet Noir
          </span>
        </div>

        <div className="relative my-auto max-w-xl space-y-6 py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-champagne)]">
            Moments worth living
          </p>

          <h2 className="font-editorial text-5xl font-semibold leading-[1.04] tracking-tight text-[var(--color-dark-fg)] xl:text-6xl">
            Life happens outside the{" "}
            <em className="italic text-[var(--color-champagne)]">ordinary.</em>
          </h2>

          <p className="max-w-md text-sm leading-relaxed text-[var(--color-dark-muted)] xl:text-base">
            Experience more. Remember everything. Real-time seat allocations, preserved ticket pricing, and signature passes.
          </p>
        </div>

        <div className="relative flex items-center justify-between border-t border-[var(--color-dark-border)]/70 pt-5 text-xs text-[var(--color-dark-muted)]">
          <span>Eventra — Beyond the Ticket</span>
          <span className="text-[var(--color-champagne)]">Concerts · Theatre · Ideas · Sport</span>
        </div>
      </aside>

      {/* Open Warm Ivory entrance column (no box-inside-box card) */}
      <main className="flex min-h-screen flex-col justify-between bg-[var(--color-bg)] lg:col-span-5">
        <div className="border-b border-[var(--color-dark-border)] bg-[var(--color-velvet)] px-5 py-4 text-[var(--color-dark-fg)] lg:hidden">
          <EventraLogo tone="light" showTagline />
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-10 sm:px-8 lg:px-10">
          <div className="border-b border-[var(--color-border-strong)] pb-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-bordeaux)]">
              Member Entrance
            </p>
            <h1 className="mt-2 font-editorial text-3xl font-semibold text-[var(--color-fg)] sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 text-sm text-[var(--color-fg-muted)]">{subtitle}</p>
          </div>

          <div className="pt-6">{children}</div>

          <div className="mt-8 border-t border-[var(--color-border)] pt-5 text-sm text-[var(--color-fg-muted)]">
            {footer}
          </div>
        </div>

        <div className="hidden border-t border-[var(--color-border)] px-10 py-4 text-[11px] text-[var(--color-fg-muted)] lg:flex lg:justify-between">
          <span>Atomic reservations</span>
          <span>Price-locked digital passes</span>
        </div>
      </main>
    </div>
  );
}
