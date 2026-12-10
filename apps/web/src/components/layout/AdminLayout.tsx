import { ArrowLeft, CalendarDays, LayoutDashboard, LogOut, Menu, PlusCircle, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext.js";
import { EventraLogo } from "./AppHeader.js";

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-[#22634D] text-white"
        : "text-[#14251F] hover:bg-[#EEF2EF]"
    }`;

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/admin" onClick={() => setSidebarOpen(false)}>
            <EventraLogo />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin sidebar"
            className="rounded-lg p-1.5 text-[#65716D] hover:bg-[#F7F7F2] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#65716D]">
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

      <div className="space-y-2 border-t border-[#E1E7E3] pt-4">
        <div className="px-3 py-1">
          <p className="truncate text-xs font-semibold text-[#14251F]">{user?.name}</p>
          <p className="truncate text-[11px] text-[#65716D]">Administrator</p>
        </div>
        <Link
          to="/events"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#14251F] hover:bg-[#EEF2EF]"
        >
          <ArrowLeft className="h-4 w-4 text-[#65716D]" aria-hidden="true" />
          Customer portal
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#B91C1C] hover:bg-[#FEE2E2]/40"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F7F2] text-[#14251F] lg:flex">
      <aside className="hidden w-60 shrink-0 border-r border-[#E1E7E3] bg-white lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#14251F]/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 border-r border-[#E1E7E3] bg-white">
            {navContent}
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E1E7E3] bg-white px-4 lg:hidden">
          <Link to="/admin">
            <EventraLogo />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-[#E1E7E3]"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
