import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Calendar, ChevronDown, LogOut, Menu, ShieldCheck, Ticket, User, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext.js";

export function EventraLogo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="28" height="28" rx="7" fill="#22634D" />
        <path
          d="M8 10.5C8 9.67 8.67 9 9.5 9H18.5C19.33 9 20 9.67 20 10.5V12.2C19.1 12.45 18.45 13.28 18.45 14.25C18.45 15.22 19.1 16.05 20 16.3V17.5C20 18.33 19.33 19 18.5 19H9.5C8.67 19 8 18.33 8 17.5V16.3C8.9 16.05 9.55 15.22 9.55 14.25C9.55 13.28 8.9 12.45 8 12.2V10.5Z"
          stroke="#F7F7F2"
          strokeWidth="1.6"
        />
        <line x1="12.5" y1="9" x2="12.5" y2="19" stroke="#F7F7F2" strokeWidth="1.3" strokeDasharray="2 2" />
      </svg>
      <span className="font-display text-lg font-extrabold tracking-tight text-[#14251F]">
        Eventra
      </span>
    </span>
  );
}

export function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate("/login", { replace: true });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-[#E9F2EE] text-[#194D3B]"
        : "text-[#65716D] hover:bg-[#F7F7F2] hover:text-[#14251F]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E1E7E3] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            to="/events"
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22634D]"
          >
            <EventraLogo />
          </Link>

          {user && (
            <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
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
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#E1E7E3] bg-white px-3 py-1.5 text-sm font-medium text-[#14251F] hover:bg-[#F7F7F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22634D]"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#22634D] text-xs font-semibold text-white">
                      {user.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="max-w-[140px] truncate">{user.name}</span>
                    <ChevronDown className="h-4 w-4 text-[#65716D]" aria-hidden="true" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="z-50 min-w-[220px] rounded-xl border border-[#E1E7E3] bg-white p-1.5 shadow-lg"
                  >
                    <div className="border-b border-[#E1E7E3] px-3 py-2">
                      <p className="text-sm font-semibold text-[#14251F]">{user.name}</p>
                      <p className="truncate text-xs text-[#65716D]">{user.email}</p>
                    </div>
                    <DropdownMenu.Item
                      onSelect={() => navigate("/profile")}
                      className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#14251F] outline-none hover:bg-[#F7F7F2] focus:bg-[#F7F7F2]"
                    >
                      <User className="h-4 w-4 text-[#65716D]" aria-hidden="true" />
                      Account profile
                    </DropdownMenu.Item>
                    {user.role === "ADMIN" && (
                      <DropdownMenu.Item
                        onSelect={() => navigate("/admin")}
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#14251F] outline-none hover:bg-[#F7F7F2] focus:bg-[#F7F7F2]"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#22634D]" aria-hidden="true" />
                        Admin console
                      </DropdownMenu.Item>
                    )}
                    <DropdownMenu.Separator className="my-1 h-px bg-[#E1E7E3]" />
                    <DropdownMenu.Item
                      onSelect={handleLogout}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#B91C1C] outline-none hover:bg-[#FEE2E2]/50 focus:bg-[#FEE2E2]/50"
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
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-[#E1E7E3] text-[#14251F] hover:bg-[#F7F7F2] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        )}
      </div>

      {user && mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E1E7E3] bg-white px-4 py-3 md:hidden"
        >
          <div className="mb-3 border-b border-[#E1E7E3] pb-3">
            <p className="text-sm font-semibold text-[#14251F]">{user.name}</p>
            <p className="text-xs text-[#65716D]">{user.email}</p>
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
              className="mt-1 flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#B91C1C] hover:bg-[#FEE2E2]/40"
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
