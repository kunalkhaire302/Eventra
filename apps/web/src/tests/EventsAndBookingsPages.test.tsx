import type { BookingRecord, EventRecord } from "@eventra/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../components/ui/Toast.js";
import { BookingsPage } from "../pages/BookingsPage.js";
import { EventsPage } from "../pages/EventsPage.js";

const upcomingEvent: EventRecord = {
  id: "evt-1",
  eventCode: "CONF-01",
  name: "Bengaluru Cloud Summit",
  description: "Distributed systems conference.",
  venue: "KTPO Bengaluru",
  category: "CONFERENCE",
  startsAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
  ticketPriceMinor: 199900,
  totalSeats: 100,
  availableSeats: 40,
  imageUrl: null,
  createdBy: "admin-1",
  deletedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("EventsPage & BookingsPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders EventsPage results, toggles filter drawer, and validates inverted price range", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            events: [upcomingEvent],
            pagination: { page: 1, limit: 12, totalItems: 1, totalPages: 1 },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <MemoryRouter initialEntries={["/events"]}>
            <EventsPage />
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Bengaluru Cloud Summit")).toBeInTheDocument();
    expect(screen.getByText("1 upcoming event")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.type(screen.getByLabelText("Min price (₹)"), "5000");
    await user.type(screen.getByLabelText("Max price (₹)"), "1000");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Minimum price cannot exceed maximum price.",
    );
  });

  it("renders BookingsPage tabs and completes cancellation through dialog", async () => {
    let bookings: BookingRecord[] = [
      {
        id: "bk-up-1",
        bookingReference: "EVT-BK001",
        userId: "u-1",
        eventId: "evt-1",
        tickets: 2,
        unitPriceMinor: 199900,
        totalPriceMinor: 399800,
        status: "CONFIRMED",
        bookedAt: new Date().toISOString(),
        cancelledAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        event: {
          id: "evt-1",
          eventCode: "CONF-01",
          name: "Bengaluru Cloud Summit",
          venue: "KTPO Bengaluru",
          category: "CONFERENCE",
          startsAt: upcomingEvent.startsAt,
          imageUrl: null,
          deletedAt: null,
        },
      },
    ];

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/bookings/me")) {
        return new Response(JSON.stringify({ success: true, data: { bookings } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/bookings/bk-up-1/cancel") && init?.method === "POST") {
        const cancelled: BookingRecord = {
          ...bookings[0]!,
          status: "CANCELLED",
          cancelledAt: new Date().toISOString(),
        };
        bookings = [cancelled];
        return new Response(JSON.stringify({ success: true, data: cancelled }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ success: false, error: { code: "NOT_FOUND", message: "No" } }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <MemoryRouter>
            <BookingsPage />
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("EVT-BK001")).toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Cancel booking" }));
    await user.click(await screen.findByRole("button", { name: "Confirm cancellation" }));

    await waitFor(() => {
      expect(screen.getByRole("tab", { name: "Cancelled (1)" })).toBeInTheDocument();
    });
    await user.click(screen.getByRole("tab", { name: "Cancelled (1)" }));
    expect(await screen.findByText("EVT-BK001")).toBeInTheDocument();
  });
});
