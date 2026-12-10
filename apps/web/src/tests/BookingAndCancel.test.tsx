import type { BookingRecord, EventRecord } from "@eventra/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../components/ui/Toast.js";
import { CancelBookingDialog } from "../features/bookings/CancelBookingDialog.js";
import { EventDetailsPage } from "../pages/EventDetailsPage.js";

const sampleEvent: EventRecord = {
  id: "evt-100",
  eventCode: "JAZZ-100",
  name: "Evening Acoustic Jazz",
  description: "An intimate acoustic showcase.",
  venue: "NCPA Mumbai",
  category: "CONCERT",
  startsAt: new Date(Date.now() + 5 * 86_400_000).toISOString(),
  ticketPriceMinor: 150000,
  totalSeats: 50,
  availableSeats: 4,
  imageUrl: null,
  createdBy: "admin-1",
  deletedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("EventDetailsPage & CancelBookingDialog", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("updates booking total dynamically and renders confirmation reference after booking", async () => {
    let remaining = 4;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/events/evt-100") && (!init?.method || init.method === "GET")) {
        return new Response(
          JSON.stringify({ success: true, data: { ...sampleEvent, availableSeats: remaining } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/api/events/evt-100/book") && init?.method === "POST") {
        remaining = 2;
        const confirmed: BookingRecord = {
          id: "bk-1",
          bookingReference: "EVT-ACOUSTIC1",
          userId: "u-1",
          eventId: "evt-100",
          tickets: 2,
          unitPriceMinor: 150000,
          totalPriceMinor: 300000,
          status: "CONFIRMED",
          bookedAt: new Date().toISOString(),
          cancelledAt: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return new Response(JSON.stringify({ success: true, data: confirmed }), {
          status: 201,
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
          <MemoryRouter initialEntries={["/events/evt-100"]}>
            <Routes>
              <Route path="/events/:id" element={<EventDetailsPage />} />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: "Evening Acoustic Jazz" })).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Increase ticket quantity" }));
    expect(screen.getByText("₹3,000")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Confirm booking" }));
    expect(await screen.findByText("EVT-ACOUSTIC1")).toBeInTheDocument();
  });

  it("renders CancelBookingDialog details and triggers confirmation callback", async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const onOpenChange = vi.fn();
    const booking: BookingRecord = {
      id: "bk-2",
      bookingReference: "EVT-CANCEL99",
      userId: "u-1",
      eventId: "evt-100",
      tickets: 3,
      unitPriceMinor: 150000,
      totalPriceMinor: 450000,
      status: "CONFIRMED",
      bookedAt: new Date().toISOString(),
      cancelledAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      event: {
        id: "evt-100",
        eventCode: "JAZZ-100",
        name: "Evening Acoustic Jazz",
        venue: "NCPA Mumbai",
        category: "CONCERT",
        startsAt: sampleEvent.startsAt,
        imageUrl: null,
        deletedAt: null,
      },
    };

    render(
      <CancelBookingDialog
        booking={booking}
        open
        onOpenChange={onOpenChange}
        onConfirm={onConfirm}
      />,
    );

    expect(screen.getByText("EVT-CANCEL99")).toBeInTheDocument();
    expect(screen.getByText("Evening Acoustic Jazz")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Confirm cancellation" }));
    expect(onConfirm).toHaveBeenCalledWith("bk-2");
  });
});
