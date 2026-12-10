import type { BookingRecord, EventRecord, PublicUser } from "@eventra/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../components/ui/Toast.js";
import { AuthProvider } from "../features/auth/AuthContext.js";
import { BookingDetailsPage } from "../pages/BookingDetailsPage.js";
import { NotFoundPage } from "../pages/NotFoundPage.js";
import { ProfilePage } from "../pages/ProfilePage.js";
import { AdminDashboardPage } from "../pages/admin/AdminDashboardPage.js";
import { AdminEventEditPage } from "../pages/admin/AdminEventEditPage.js";
import { AdminEventNewPage } from "../pages/admin/AdminEventNewPage.js";

const adminUser: PublicUser = {
  id: "adm-1",
  name: "Eventra Admin",
  email: "admin@eventra.local",
  role: "ADMIN",
  createdAt: new Date().toISOString(),
};

const sampleEvent: EventRecord = {
  id: "evt-1",
  eventCode: "CONF-2027",
  name: "Future Tech Summit",
  description: "Full conference track.",
  venue: "Bengaluru",
  category: "CONFERENCE",
  startsAt: new Date(Date.now() + 8 * 86_400_000).toISOString(),
  ticketPriceMinor: 250000,
  totalSeats: 200,
  availableSeats: 180,
  imageUrl: null,
  createdBy: "adm-1",
  deletedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const sampleBooking: BookingRecord = {
  id: "bk-10",
  bookingReference: "EVT-REC10",
  userId: "adm-1",
  eventId: "evt-1",
  tickets: 2,
  unitPriceMinor: 250000,
  totalPriceMinor: 500000,
  status: "CONFIRMED",
  bookedAt: new Date().toISOString(),
  cancelledAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  event: {
    id: "evt-1",
    eventCode: "CONF-2027",
    name: "Future Tech Summit",
    venue: "Bengaluru",
    category: "CONFERENCE",
    startsAt: sampleEvent.startsAt,
    imageUrl: null,
    deletedAt: null,
  },
};

function renderApp(ui: React.ReactNode, initialPath = "/") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[initialPath]}>{ui}</MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe("Admin Dashboard, Event Forms, Booking Details, Profile & NotFound", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/auth/me")) {
        return new Response(JSON.stringify({ success: true, data: { user: adminUser } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/admin/events")) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              events: [sampleEvent],
              metrics: {
                totalEvents: 1,
                upcomingEvents: 1,
                soldOutUpcomingEvents: 0,
                confirmedTicketCount: 20,
                availableTicketInventory: 180,
              },
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/api/events/evt-1") && (!init?.method || init.method === "GET")) {
        return new Response(JSON.stringify({ success: true, data: sampleEvent }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/events/evt-1") && init?.method === "PUT") {
        return new Response(
          JSON.stringify({ success: true, data: { ...sampleEvent, name: "Updated Summit" } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/api/events") && init?.method === "POST") {
        return new Response(JSON.stringify({ success: true, data: sampleEvent }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/bookings/bk-10")) {
        return new Response(JSON.stringify({ success: true, data: sampleBooking }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ success: false, error: { code: "NOT_FOUND", message: "No" } }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });
  });

  it("renders AdminDashboardPage real metrics", async () => {
    renderApp(<AdminDashboardPage />);
    expect(await screen.findByText("Operations overview")).toBeInTheDocument();
    expect(screen.getByText("180")).toBeInTheDocument();
    expect(screen.getAllByText("Future Tech Summit").length).toBeGreaterThanOrEqual(1);
  });

  it("renders AdminEventNewPage and AdminEventEditPage and submits updates", async () => {
    const user = userEvent.setup();

    renderApp(
      <Routes>
        <Route path="/admin/events/new" element={<AdminEventNewPage />} />
        <Route path="/admin/events" element={<div>Events List</div>} />
      </Routes>,
      "/admin/events/new",
    );
    expect(await screen.findByText("Create new event")).toBeInTheDocument();

    renderApp(
      <Routes>
        <Route path="/admin/events/:id/edit" element={<AdminEventEditPage />} />
        <Route path="/admin/events" element={<div>Events List</div>} />
      </Routes>,
      "/admin/events/evt-1/edit",
    );
    expect(await screen.findByText("Edit event: CONF-2027")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("Events List")).toBeInTheDocument();
  });

  it("renders BookingDetailsPage, ProfilePage, and NotFoundPage", async () => {
    renderApp(
      <Routes>
        <Route path="/bookings/:id" element={<BookingDetailsPage />} />
      </Routes>,
      "/bookings/bk-10",
    );
    expect((await screen.findAllByText("EVT-REC10")).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("₹5,000")).toBeInTheDocument();

    renderApp(<ProfilePage />);
    expect(await screen.findAllByText("admin@eventra.local")).not.toHaveLength(0);

    renderApp(<NotFoundPage />);
    expect(screen.getByText("Page not found")).toBeInTheDocument();
  });
});
