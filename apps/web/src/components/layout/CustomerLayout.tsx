import { Outlet } from "react-router-dom";
import { AppHeader } from "./AppHeader.js";

export function CustomerLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-fg)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <AppHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 outline-none sm:px-6 lg:px-8"
      >
        <Outlet />
      </main>
      <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-[var(--color-fg-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-semibold text-[var(--color-fg)]">
            Eventra — The Experience OS · Discover experiences. Book with confidence.
          </p>
          <p>Atomic reservations backed by Cloudflare Workers &amp; D1.</p>
        </div>
      </footer>
    </div>
  );
}
