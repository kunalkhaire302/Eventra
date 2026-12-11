import {
  ArrowLeft,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  User,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext.js";
import { EventraLogo } from "./AppHeader.js";

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-10 items-center gap-3 border-l-2 px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-champagne)] ${
      isActive
        ? "border-[var(--color-champagne)] bg-[var(--color-plum)] text-[var(--color-champagne)] font-semibold"
        : "border-transparent text-[var(--color-dark-muted)] hover:bg-[var(--color-plum)]/60 hover:text-[var(--color-dark-fg)]"
    }`;

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--color-velvet)] p-5 text-[var(--color-dark-fg)]">
      <div className="space-y-8">
        <div className="flex items-center justify-between border-b border-[var(--color-dark-border)] pb-4">
          <Link to="/admin" onClick={() => setSidebarOpen(false)}>
            <EventraLogo tone="light" showTagline studio />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-dark-muted)] hover:bg-[var(--color-plum)] hover:text-[var(--color-dark-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-champagne)] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div>
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-dark-muted)]">
            Operations
          </p>
          <nav aria-label="Admin navigation" className="mt-2.5 space-y-1">
            <NavLink to="/admin" end className={navClass} onClick={() => setSidebarOpen(false)}>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Overview
            </NavLink>
            <NavLink
              to="/admin/events"
              end
              className={navClass}
              onClick={() => setSidebarOpen(false)}
            >
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Manage events
            </NavLink>
            <NavLink
              to="/admin/events/new"
              className={navClass}
              onClick={() => setSidebarOpen(false)}
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Create event
            </NavLink>
          </nav>
        </div>
      </div>

      <div className="space-y-1.5 border-t border-[var(--color-dark-border)] pt-4">
        <div className="mb-2 rounded-[var(--radius-md)] border border-[var(--color-dark-border)] bg-[var(--color-plum)]/65 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-[var(--color-dark-fg)]">{user?.name}</p>
          <p className="truncate text-[11px] uppercase tracking-wider text-[var(--color-champagne)]">
            Studio Admin
          </p>
        </div>
        <Link
          to="/profile"
          onClick={() => setSidebarOpen(false)}
          className="flex min-h-10 items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-[var(--color-dark-muted)] transition-colors hover:bg-[var(--color-plum)]/60 hover:text-[var(--color-dark-fg)]"
        >
          <User className="h-4 w-4" aria-hidden="true" />
          Account
        </Link>
        <Link
          to="/events"
          className="flex min-h-10 items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-[var(--color-dark-muted)] transition-colors hover:bg-[var(--color-plum)]/60 hover:text-[var(--color-dark-fg)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Customer portal
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-[#F5A7B3] transition-colors hover:bg-[var(--color-plum)]/60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)] lg:flex">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <aside className="hidden w-60 shrink-0 border-r border-[var(--color-dark-border)] bg-[var(--color-velvet)] lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation drawer"
        >
          <div
            className="fixed inset-0 bg-[var(--color-velvet)]/65 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-68 shadow-2xl">{navContent}</aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--color-dark-border)] bg-[var(--color-velvet)] px-4 text-[var(--color-dark-fg)] lg:hidden">
          <Link to="/admin">
            <EventraLogo tone="light" studio />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
            className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-dark-border)] bg-[var(--color-plum)]/60 hover:bg-[var(--color-plum)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-champagne)]"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-7xl px-4 py-8 outline-none sm:px-6 lg:px-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
