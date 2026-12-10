import { Outlet } from "react-router-dom";
import { AppHeader } from "./AppHeader.js";

export function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F2] text-[#14251F]">
      <AppHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <footer className="border-t border-[#E1E7E3] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-[#65716D] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-medium text-[#14251F]">
            Eventra — Discover experiences. Book with confidence.
          </p>
          <p>Transactional ticketing powered by Cloudflare Workers &amp; D1.</p>
        </div>
      </footer>
    </div>
  );
}
