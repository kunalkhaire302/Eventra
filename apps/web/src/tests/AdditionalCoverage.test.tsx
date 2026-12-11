import type { EventRecord, PublicUser } from "@eventra/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppHeader } from "../components/layout/AppHeader.js";
import { ToastProvider } from "../components/ui/Toast.js";
import { AuthProvider } from "../features/auth/AuthContext.js";
import { RegisterPage } from "../pages/RegisterPage.js";
import { AdminEventNewPage } from "../pages/admin/AdminEventNewPage.js";
import { AdminEventsPage } from "../pages/admin/AdminEventsPage.js";

const adminUser: PublicUser = {
  id: "adm-1",
  name: "Eventra Admin",
  email: "admin@eventra.local",
  role: "ADMIN",
  createdAt: new Date().toISOString(),
};

const eventNoBookings: EventRecord = {
  id: "evt-clean",
  eventCode: "CLN-2027",
  name: "Clean Unbooked Workshop",
  description: "Full workshop schedule without confirmed bookings.",
  venue: "Pune Hall",
  category: "WORKSHOP",
  startsAt: new Date(Date.now() + 9 * 86_400_000).toISOString(),
  ticketPriceMinor: 99900,
  totalSeats: 40,
  availableSeats: 40,
  imageUrl: null,
  createdBy: "adm-1",
  deletedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function renderWithProviders(ui: React.ReactNode, initialPath = "/") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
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

describe("Additional Frontend Workflows & Coverage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("submits RegisterPage successfully and displays API errors when registration fails", async () => {
    let callCount = 0;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/auth/me")) {
        return new Response(
          JSON.stringify({ success: false, error: { code: "UNAUTHORIZED", message: "No" } }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/api/auth/register")) {
        callCount += 1;
        if (callCount === 1) {
          return new Response(
            JSON.stringify({
              success: false,
              error: { code: "EMAIL_ALREADY_EXISTS", message: "Email already registered." },
            }),
            { status: 409, headers: { "Content-Type": "application/json" } },
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: { user: { ...adminUser, role: "USER", email: "new@eventra.test" } },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response("{}", { status: 404 });
    });

    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/events" element={<div>Discovery Home</div>} />
      </Routes>,
      "/register",
    );

    await user.type(screen.getByLabelText("Full name"), "New Customer");
    await user.type(screen.getByLabelText("Email address"), "new@eventra.test");
    await user.type(screen.getByLabelText("Password", { exact: true }), "CustomerPass123");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Email already registered.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Discovery Home")).toBeInTheDocument();
  });

  it("toggles AppHeader mobile menu and triggers logout", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/auth/me")) {
        return new Response(JSON.stringify({ success: true, data: { user: adminUser } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/auth/logout")) {
        return new Response(JSON.stringify({ success: true, data: { loggedOut: true } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response("{}", { status: 404 });
    });

    const user = userEvent.setup();
    renderWithProviders(
      <>
        <AppHeader />
        <Routes>
          <Route path="/events" element={<div>Events View</div>} />
          <Route path="/login" element={<div>Login View</div>} />
        </Routes>
      </>,
      "/events",
    );

    expect(await screen.findByRole("link", { name: "Eventra Studio" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Open navigation menu" }));
    await user.click(screen.getByRole("button", { name: /Sign out/i }));
    expect(await screen.findByText("Login View")).toBeInTheDocument();
  });

  it("submits AdminEventNewPage and executes Add Seats & Delete on AdminEventsPage", async () => {
    let deleted = false;
    let totalSeats = eventNoBookings.totalSeats;
    let availableSeats = eventNoBookings.availableSeats;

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
              events: deleted ? [] : [{ ...eventNoBookings, totalSeats, availableSeats }],
              metrics: {
                totalEvents: deleted ? 0 : 1,
                upcomingEvents: deleted ? 0 : 1,
                soldOutUpcomingEvents: 0,
                confirmedTicketCount: 0,
                availableTicketInventory: deleted ? 0 : availableSeats,
              },
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/api/events") && init?.method === "POST") {
        return new Response(JSON.stringify({ success: true, data: eventNoBookings }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/events/evt-clean/add-seats") && init?.method === "POST") {
        totalSeats += 15;
        availableSeats += 15;
        return new Response(
          JSON.stringify({
            success: true,
            data: { ...eventNoBookings, totalSeats, availableSeats },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/api/events/evt-clean") && init?.method === "DELETE") {
        deleted = true;
        return new Response(
          JSON.stringify({ success: true, data: { id: "evt-clean", deleted: true } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response("{}", { status: 404 });
    });

    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/admin/events/new" element={<AdminEventNewPage />} />
        <Route path="/admin/events" element={<AdminEventsPage />} />
      </Routes>,
      "/admin/events/new",
    );

    await user.type(screen.getByLabelText("Event code"), "CLN-2027");
    await user.type(screen.getByLabelText("Event name"), "Clean Unbooked Workshop");
    await user.type(
      screen.getByLabelText("Description"),
      "Full workshop schedule without confirmed bookings.",
    );
    await user.type(screen.getByLabelText("Venue"), "Pune Hall");
    await user.click(screen.getByRole("button", { name: "Create event" }));

    // Add seats after navigating to Manage events
    const addSeatBtns = await screen.findAllByRole("button", {
      name: /Add seats to Clean Unbooked Workshop/i,
    });
    expect(screen.getAllByText("CLN-2027").length).toBeGreaterThan(0);
    await user.click(addSeatBtns[0]!);
    const seatsInput = await screen.findByLabelText("Additional seats");
    await user.clear(seatsInput);
    await user.type(seatsInput, "15");
    await user.click(screen.getByRole("button", { name: "Add seats" }));

    await waitFor(() => {
      expect(screen.getAllByText("55 / 55").length).toBeGreaterThan(0);
    });

    // Delete event
    await user.click(screen.getAllByRole("button", { name: /Delete Clean Unbooked Workshop/i })[0]!);
    await user.click(await screen.findByRole("button", { name: "Confirm deletion" }));

    await waitFor(() => {
      expect(screen.getByText("No matching events found.")).toBeInTheDocument();
    });
  }, 15_000);
});
