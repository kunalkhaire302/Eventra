import type { EventRecord, PublicUser } from "@eventra/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppHeader } from "../components/layout/AppHeader.js";
import { ToastProvider } from "../components/ui/Toast.js";
import { DeleteEventDialog } from "../features/admin/DeleteEventDialog.js";
import { EventForm } from "../features/admin/EventForm.js";
import { AuthProvider } from "../features/auth/AuthContext.js";
import { AdminEventsPage } from "../pages/admin/AdminEventsPage.js";
import { ProtectedRoute } from "../routes/ProtectedRoute.js";

const sampleEvent: EventRecord = {
  id: "evt-1",
  eventCode: "ADM-101",
  name: "Admin Event",
  description: "Full description for admin management test.",
  venue: "Delhi",
  category: "CONFERENCE",
  startsAt: new Date(Date.now() + 10 * 86_400_000).toISOString(),
  ticketPriceMinor: 100000,
  totalSeats: 100,
  availableSeats: 95,
  imageUrl: null,
  createdBy: "admin-1",
  deletedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("Navigation, RBAC Guards & Admin Components", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("hides Admin console link for ordinary USER and blocks admin route", async () => {
    const regularUser: PublicUser = {
      id: "u-1",
      name: "Normal User",
      email: "user@eventra.test",
      role: "USER",
      createdAt: new Date().toISOString(),
    };
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { user: regularUser } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={["/admin"]}>
              <AppHeader />
              <Routes>
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin>
                      <div>Admin Secret</div>
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Access restricted")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Eventra Studio" })).not.toBeInTheDocument();
  });

  it("validates and submits EventForm and renders DeleteEventDialog warning", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <EventForm mode="create" onSubmit={onSubmit} onCancel={vi.fn()} />,
    );

    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Event code"), "blr-test-1");
    await user.type(screen.getByLabelText("Event name"), "Bengaluru Test Event");
    await user.type(
      screen.getByLabelText("Description"),
      "A comprehensive description for testing EventForm.",
    );
    await user.type(screen.getByLabelText("Venue"), "Indiranagar Stage");
    await user.click(screen.getByRole("button", { name: "Create event" }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        eventCode: "BLR-TEST-1",
        name: "Bengaluru Test Event",
        venue: "Indiranagar Stage",
      }),
    );

    const onDelete = vi.fn().mockResolvedValue(undefined);
    render(
      <DeleteEventDialog
        event={sampleEvent}
        open
        onOpenChange={vi.fn()}
        onConfirm={onDelete}
      />,
    );
    expect(screen.getByText(/confirmed ticket/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Confirm deletion" }));
    expect(onDelete).toHaveBeenCalledWith("evt-1");
  }, 15_000);

  it("renders AdminEventsPage table and filters by search query", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            events: [sampleEvent],
            metrics: {
              totalEvents: 1,
              upcomingEvents: 1,
              soldOutUpcomingEvents: 0,
              confirmedTicketCount: 5,
              availableTicketInventory: 95,
            },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <MemoryRouter>
            <AdminEventsPage />
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findAllByText("ADM-101")).not.toHaveLength(0);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Filter events"), "NoMatchXYZ");
    expect(await screen.findByText("No matching events found.")).toBeInTheDocument();
  });
});
