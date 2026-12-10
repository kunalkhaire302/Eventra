import { ArrowLeft, CalendarDays, LayoutDashboard, LogOut, Menu, PlusCircle, User, X } from "lucide-react";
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
    `flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-lime)] ${
      isActive
        ? "bg-[var(--color-accent-lime)] text-[var(--color-midnight-pine)] font-semibold"
        : "text-white/85 hover:bg-white/10 hover:text-white"
    }`;

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--color-midnight-pine)] p-4 text-white">
      <div className="space-y-7">
        <div className="flex items-center justify-between px-1">
          <Link to="/admin" onClick={() => setSidebarOpen(false)}>
            <EventraLogo tone="light" showTagline />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-lime)] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-white/60">
            Operations
          </p>
          <nav aria-label="Admin navigation" className="mt-2 space-y-1">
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

      <div className="space-y-2 border-t border-white/15 pt-4">
        <div className="rounded-lg bg-white/5 px-3 py-2">
          <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
          <p className="truncate text-[11px] text-[var(--color-accent-lime)]">Administrator</p>
        </div>
        <Link
          to="/profile"
          onClick={() => setSidebarOpen(false)}
          className="flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
        >
          <User className="h-4 w-4 text-white/70" aria-hidden="true" />
          Account profile
        </Link>
        <Link
          to="/events"
          className="flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 text-white/70" aria-hidden="true" />
          Customer portal
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#FCA5A5] transition-colors hover:bg-white/10"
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

      <aside className="hidden w-64 shrink-0 border-r border-[var(--color-midnight-pine)] bg-[var(--color-midnight-pine)] lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation drawer">
          <div
            className="fixed inset-0 bg-[var(--color-midnight-pine)]/60 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-68 shadow-2xl">{navContent}</aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 px-4 backdrop-blur-sm lg:hidden">
          <Link to="/admin">
            <EventraLogo />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
            className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-6xl px-4 py-8 outline-none sm:px-6 lg:px-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
