import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Calendar, ChevronDown, LogOut, Menu, ShieldCheck, Ticket, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext.js";

export function EventraLogo({
  tone = "dark",
  showTagline = false,
}: {
  tone?: "dark" | "light";
  showTagline?: boolean;
}) {
  const isLightText = tone === "light";

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width="30"
        height="30"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="28"
          height="28"
          rx="8"
          fill={isLightText ? "#D9F36A" : "#102B25"}
        />
        <path
          d="M7.5 10.5C7.5 9.67 8.17 9 9 9H19C19.83 9 20.5 9.67 20.5 10.5V12.2C19.6 12.45 18.95 13.28 18.95 14.25C18.95 15.22 19.6 16.05 20.5 16.3V17.5C20.5 18.33 19.83 19 19 19H9C8.17 19 7.5 18.33 7.5 17.5V16.3C8.4 16.05 9.05 15.22 9.05 14.25C9.05 13.28 8.4 12.45 7.5 12.2V10.5Z"
          stroke={isLightText ? "#102B25" : "#F7F7F2"}
          strokeWidth="1.6"
        />
        <line
          x1="12.5"
          y1="9"
          x2="12.5"
          y2="19"
          stroke={isLightText ? "#102B25" : "#D9F36A"}
          strokeWidth="1.4"
          strokeDasharray="2 2"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-lg font-extrabold tracking-tight ${
            isLightText ? "text-white" : "text-[var(--color-midnight-pine)]"
          }`}
        >
          Eventra
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 text-[10px] font-semibold uppercase tracking-widest ${
              isLightText ? "text-[var(--color-accent-lime)]" : "text-[var(--color-fg-muted)]"
            }`}
          >
            Experience OS
          </span>
        )}
      </span>
    </span>
  );
}

export function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] ${
      isActive
        ? "bg-[var(--color-sage-soft)] text-[var(--color-midnight-pine)] font-semibold"
        : "text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-fg)]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            to="/events"
            className="rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            <EventraLogo />
          </Link>

          {user && (
            <nav aria-label="Primary navigation" className="hidden items-center gap-1.5 md:flex">
              <NavLink to="/events" className={navLinkClass}>
                <Calendar className="h-4 w-4" aria-hidden="true" />
                Explore events
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                <Ticket className="h-4 w-4" aria-hidden="true" />
                My bookings
              </NavLink>
              {user.role === "ADMIN" && (
                <NavLink to="/admin" className={navLinkClass}>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Admin console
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
                    className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-sm font-medium text-[var(--color-fg)] transition-colors hover:bg-[var(--color-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-midnight-pine)] text-xs font-bold text-[var(--color-accent-lime)]">
                      {user.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="max-w-[140px] truncate">{user.name}</span>
                    <ChevronDown className="h-4 w-4 text-[var(--color-fg-muted)]" aria-hidden="true" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="z-50 min-w-[230px] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-md)]"
                  >
                    <div className="border-b border-[var(--color-border)] px-3 py-2.5">
                      <p className="text-sm font-semibold text-[var(--color-fg)]">{user.name}</p>
                      <p className="truncate text-xs text-[var(--color-fg-muted)]">{user.email}</p>
                    </div>
                    <DropdownMenu.Item
                      onSelect={() => navigate("/profile")}
                      className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--color-fg)] outline-none hover:bg-[var(--color-surface-subtle)] focus:bg-[var(--color-surface-subtle)]"
                    >
                      <User className="h-4 w-4 text-[var(--color-fg-muted)]" aria-hidden="true" />
                      Account profile
                    </DropdownMenu.Item>
                    {user.role === "ADMIN" && (
                      <DropdownMenu.Item
                        onSelect={() => navigate("/admin")}
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--color-fg)] outline-none hover:bg-[var(--color-surface-subtle)] focus:bg-[var(--color-surface-subtle)]"
                      >
                        <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                        Admin console
                      </DropdownMenu.Item>
                    )}
                    <DropdownMenu.Separator className="my-1 h-px bg-[var(--color-border)]" />
                    <DropdownMenu.Item
                      onSelect={handleLogout}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[var(--color-danger)] outline-none hover:bg-[var(--color-danger-bg)]/60 focus:bg-[var(--color-danger-bg)]/60"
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
              className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-fg)] hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        )}
      </div>

      {user && mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 shadow-[var(--shadow-sm)] md:hidden"
        >
          <div className="mb-3 flex items-center gap-3 border-b border-[var(--color-border)] pb-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-midnight-pine)] text-xs font-bold text-[var(--color-accent-lime)]">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--color-fg)]">{user.name}</p>
              <p className="truncate text-xs text-[var(--color-fg-muted)]">{user.email}</p>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <NavLink
              to="/events"
              className={navLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              Explore events
            </NavLink>
            <NavLink
              to="/bookings"
              className={navLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Ticket className="h-4 w-4" aria-hidden="true" />
              My bookings
            </NavLink>
            <NavLink
              to="/profile"
              className={navLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <User className="h-4 w-4" aria-hidden="true" />
              Account profile
            </NavLink>
            {user.role === "ADMIN" && (
              <NavLink
                to="/admin"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Admin console
              </NavLink>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-1 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-left text-sm font-medium text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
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
