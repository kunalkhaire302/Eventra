import { Compass, Sparkles, Ticket, User } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext.js";
import { AppHeader } from "./AppHeader.js";

export function CustomerLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  const isDiscover =
    location.pathname.startsWith("/events") && searchParams.get("availableOnly") !== "true";
  const isWhatsOn =
    location.pathname.startsWith("/events") && searchParams.get("availableOnly") === "true";
  const isPasses = location.pathname.startsWith("/bookings");
  const isAccount = location.pathname.startsWith("/profile");

  const dockClass = (active: boolean) =>
    `flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-champagne)] ${
      active
        ? "text-[var(--color-champagne)]"
        : "text-[var(--color-dark-muted)] hover:text-[var(--color-dark-fg)]"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-fg)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <AppHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="w-full flex-1 outline-none"
      >
        <Outlet />
      </main>

      <footer className="border-t border-[var(--color-dark-border)] bg-[var(--color-velvet)] pb-20 text-[var(--color-dark-fg)] md:pb-0">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="font-editorial text-base font-semibold text-[var(--color-dark-fg)]">
              Eventra <span className="text-[var(--color-champagne)]">— Beyond the Ticket</span>
            </p>
            <p className="text-[var(--color-dark-muted)]">
              Life happens outside the ordinary. Discover experiences worth being there for.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[var(--color-dark-muted)]">
            <Link to="/events" className="hover:text-[var(--color-champagne)]">
              Discover
            </Link>
            <Link to="/bookings" className="hover:text-[var(--color-champagne)]">
              My Passes
            </Link>
            <Link to="/profile" className="hover:text-[var(--color-champagne)]">
              Account
            </Link>
          </div>
        </div>
      </footer>

      {user && (
        <nav
          aria-label="Mobile quick dock"
          className="no-print fixed inset-x-0 bottom-0 z-[var(--z-dock)] flex border-t border-[var(--color-dark-border)] bg-[var(--color-velvet)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
        >
          <Link to="/events" className={dockClass(isDiscover)}>
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Discover</span>
          </Link>
          <Link to="/events?availableOnly=true" className={dockClass(isWhatsOn)}>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>What&apos;s On</span>
          </Link>
          <Link to="/bookings" className={dockClass(isPasses)}>
            <Ticket className="h-4 w-4" aria-hidden="true" />
            <span>My Passes</span>
          </Link>
          <Link to="/profile" className={dockClass(isAccount)}>
            <User className="h-4 w-4" aria-hidden="true" />
            <span>Account</span>
          </Link>
        </nav>
      )}
    </div>
  );
}
