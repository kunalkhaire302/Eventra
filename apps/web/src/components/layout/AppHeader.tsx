import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  ChevronDown,
  Compass,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  Ticket,
  User,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext.js";

export function EventraLogo({
  tone = "dark",
  showTagline = false,
  studio = false,
}: {
  tone?: "dark" | "light";
  showTagline?: boolean;
  studio?: boolean;
}) {
  const isLightText = tone === "light";

  return (
    <span className="inline-flex items-center gap-3">
      <svg
        width="32"
        height="32"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="28"
          height="28"
          rx="5"
          fill={isLightText ? "#35232E" : "#151218"}
          stroke={isLightText ? "#D7B98E" : "#151218"}
          strokeWidth="1"
        />
        <path
          d="M7.5 10.5C7.5 9.67 8.17 9 9 9H19C19.83 9 20.5 9.67 20.5 10.5V12.2C19.6 12.45 18.95 13.28 18.95 14.25C18.95 15.22 19.6 16.05 20.5 16.3V17.5C20.5 18.33 19.83 19 19 19H9C8.17 19 7.5 18.33 7.5 17.5V16.3C8.4 16.05 9.05 15.22 9.05 14.25C9.05 13.28 8.4 12.45 7.5 12.2V10.5Z"
          stroke="#D7B98E"
          strokeWidth="1.45"
        />
        <line
          x1="12.5"
          y1="9"
          x2="12.5"
          y2="19"
          stroke={isLightText ? "#F6F1EA" : "#D7B98E"}
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-editorial text-xl font-semibold tracking-tight ${
            isLightText ? "text-[var(--color-dark-fg)]" : "text-[var(--color-fg)]"
          }`}
        >
          Eventra
          {studio && (
            <span className="ml-1.5 font-display text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-champagne)]">
              Studio
            </span>
          )}
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[10px] font-medium uppercase tracking-[0.2em] ${
              isLightText ? "text-[var(--color-champagne)]" : "text-[var(--color-fg-muted)]"
            }`}
          >
            {studio ? "Operations Atelier" : "Beyond the Ticket"}
          </span>
        )}
      </span>
    </span>
  );
}

export function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const isDiscoverActive =
    location.pathname.startsWith("/events") && searchParams.get("availableOnly") !== "true";
  const isWhatsOnActive =
    location.pathname.startsWith("/events") && searchParams.get("availableOnly") === "true";

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate("/login", { replace: true });
  };

  const navItemClass = (active: boolean) =>
    `inline-flex min-h-10 items-center gap-2 border-b-2 px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-champagne)] ${
      active
        ? "border-[var(--color-champagne)] text-[var(--color-champagne)]"
        : "border-transparent text-[var(--color-dark-muted)] hover:border-[var(--color-dark-border)] hover:text-[var(--color-dark-fg)]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-dark-border)] bg-[var(--color-velvet)]/95 text-[var(--color-dark-fg)] backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-10">
          <Link
            to="/events"
            className="rounded-[var(--radius-sm)] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-champagne)]"
          >
            <EventraLogo tone="light" showTagline />
          </Link>

          {user && (
            <nav aria-label="Primary navigation" className="hidden items-center gap-4 md:flex">
              <Link to="/events" className={navItemClass(isDiscoverActive)}>
                Discover
              </Link>
              <Link to="/events?availableOnly=true" className={navItemClass(isWhatsOnActive)}>
                What&apos;s On
              </Link>
              <NavLink to="/bookings" className={({ isActive }) => navItemClass(isActive)}>
                My Passes
              </NavLink>
              {user.role === "ADMIN" && (
                <NavLink to="/admin" className={({ isActive }) => navItemClass(isActive)}>
                  Eventra Studio
                </NavLink>
              )}
            </nav>
          )}
        </div>

        {user && (
          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-dark-border)] bg-[var(--color-plum)]/70 px-3 py-1.5 text-sm font-medium text-[var(--color-dark-fg)] transition-colors hover:border-[var(--color-champagne)]/50 hover:bg-[var(--color-plum)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-champagne)]"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-champagne)] text-xs font-bold text-[var(--color-velvet)]">
                      {user.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="max-w-[140px] truncate text-xs font-medium tracking-wide">
                      {user.name}
                    </span>
                    <ChevronDown
                      className="h-3.5 w-3.5 text-[var(--color-dark-muted)]"
                      aria-hidden="true"
                    />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={8}
                    className="z-50 min-w-[240px] rounded-[var(--radius-lg)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-md)]"
                  >
                    <div className="border-b border-[var(--color-border)] px-3 py-2.5">
                      <p className="text-sm font-semibold text-[var(--color-fg)]">{user.name}</p>
                      <p className="truncate text-xs text-[var(--color-fg-muted)]">{user.email}</p>
                    </div>
                    <DropdownMenu.Item
                      onSelect={() => navigate("/profile")}
                      className="mt-1 flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-sm text-[var(--color-fg)] outline-none hover:bg-[var(--color-surface-subtle)] focus:bg-[var(--color-surface-subtle)]"
                    >
                      <User className="h-4 w-4 text-[var(--color-bordeaux)]" aria-hidden="true" />
                      Account
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      onSelect={() => navigate("/bookings")}
                      className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-sm text-[var(--color-fg)] outline-none hover:bg-[var(--color-surface-subtle)] focus:bg-[var(--color-surface-subtle)]"
                    >
                      <Ticket className="h-4 w-4 text-[var(--color-bordeaux)]" aria-hidden="true" />
                      My Passes
                    </DropdownMenu.Item>
                    {user.role === "ADMIN" && (
                      <DropdownMenu.Item
                        onSelect={() => navigate("/admin")}
                        className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-sm text-[var(--color-fg)] outline-none hover:bg-[var(--color-surface-subtle)] focus:bg-[var(--color-surface-subtle)]"
                      >
                        <ShieldCheck className="h-4 w-4 text-[var(--color-bordeaux)]" aria-hidden="true" />
                        Eventra Studio
                      </DropdownMenu.Item>
                    )}
                    <DropdownMenu.Separator className="my-1 h-px bg-[var(--color-border)]" />
                    <DropdownMenu.Item
                      onSelect={handleLogout}
                      className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-[var(--color-danger-fg)] outline-none hover:bg-[var(--color-danger-bg)] focus:bg-[var(--color-danger-bg)]"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign out
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-dark-border)] bg-[var(--color-plum)]/60 text-[var(--color-dark-fg)] hover:bg-[var(--color-plum)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-champagne)] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        )}
      </div>

      {user && mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--color-dark-border)] bg-[var(--color-velvet)] px-4 py-4 shadow-[var(--shadow-md)] md:hidden"
        >
          <div className="mb-3 flex items-center gap-3 border-b border-[var(--color-dark-border)] pb-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-champagne)] text-sm font-bold text-[var(--color-velvet)]">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--color-dark-fg)]">{user.name}</p>
              <p className="truncate text-xs text-[var(--color-dark-muted)]">{user.email}</p>
            </div>
          </div>

          <div className="space-y-1">
            <Link
              to="/events"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-[var(--color-dark-fg)] hover:bg-[var(--color-plum)]"
            >
              <Compass className="h-4 w-4 text-[var(--color-champagne)]" aria-hidden="true" />
              Discover
            </Link>
            <Link
              to="/events?availableOnly=true"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-[var(--color-dark-fg)] hover:bg-[var(--color-plum)]"
            >
              <Sparkles className="h-4 w-4 text-[var(--color-champagne)]" aria-hidden="true" />
              What&apos;s On
            </Link>
            <Link
              to="/bookings"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-[var(--color-dark-fg)] hover:bg-[var(--color-plum)]"
            >
              <Ticket className="h-4 w-4 text-[var(--color-champagne)]" aria-hidden="true" />
              My Passes
            </Link>
            <Link
              to="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-[var(--color-dark-fg)] hover:bg-[var(--color-plum)]"
            >
              <User className="h-4 w-4 text-[var(--color-champagne)]" aria-hidden="true" />
              Account
            </Link>
            {user.role === "ADMIN" && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-[var(--color-dark-fg)] hover:bg-[var(--color-plum)]"
              >
                <ShieldCheck className="h-4 w-4 text-[var(--color-champagne)]" aria-hidden="true" />
                Eventra Studio
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-left text-sm font-medium text-[#FCA5A5] hover:bg-[var(--color-plum)]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
