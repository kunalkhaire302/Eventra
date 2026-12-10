import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { BookingRecord, EventRecord } from "@eventra/shared";
import { PasswordInput } from "../components/ui/Input.js";
import { Pagination } from "../components/ui/Navigation.js";
import { ToastProvider } from "../components/ui/Toast.js";
import { TicketPass } from "../features/bookings/TicketPass.js";
import { EventDetailsPage } from "../pages/EventDetailsPage.js";

const futureStart = new Date(Date.now() + 10 * 86_400_000).toISOString();
const pastStart = new Date(Date.now() - 2 * 86_400_000).toISOString();

const confirmedFutureBooking: BookingRecord = {
  id: "bk-pass-1",
  bookingReference: "EVT-PASS99",
  userId: "u-1",
  eventId: "evt-pass-1",
  tickets: 2,
  unitPriceMinor: 125000,
  totalPriceMinor: 250000,
  status: "CONFIRMED",
  bookedAt: new Date(Date.now() - 86_400_000).toISOString(),
  cancelledAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  event: {
    id: "evt-pass-1",
    eventCode: "PASS-100",
    name: "Midnight Botanical Gala",
    venue: "Glasshouse Pavilion, Bengaluru",
    category: "FESTIVAL",
    startsAt: futureStart,
    imageUrl: "https://invalid.example.com/missing.png",
    deletedAt: null,
  },
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Accessibility, Digital Ticket Pass & Component Interactions", () => {
  it("renders full printable TicketPass, triggers window.print, falls back broken images, and explains past cutoff", async () => {
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => undefined);
    const cancelSpy = vi.fn();

    const { rerender } = render(
      <MemoryRouter>
        <TicketPass
          booking={confirmedFutureBooking}
          variant="full"
          canCancel
          onRequestCancel={cancelSpy}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("EVT-PASS99")).toBeInTheDocument();
    expect(screen.getByText("₹2,500")).toBeInTheDocument();
    expect(screen.getByText(/No payment gateway or scannable barcode check is required/i)).toBeInTheDocument();

    const img = screen.getByAltText("Midnight Botanical Gala") as HTMLImageElement;
    fireEvent.error(img);
    expect(img.src).toContain("/images/categories/festival-320.webp");

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Print pass" }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Cancel booking" }));
    expect(cancelSpy).toHaveBeenCalledTimes(1);

    rerender(
      <MemoryRouter>
        <TicketPass
          booking={{
            ...confirmedFutureBooking,
            event: {
              ...confirmedFutureBooking.event!,
              startsAt: pastStart,
            },
          }}
          variant="full"
          canCancel={false}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText("Cancellation unavailable after event start.")).toBeInTheDocument();
  });

  it("enforces Pagination bounds and invokes onPageChange", async () => {
    const onPageChange = vi.fn();
    const { rerender } = render(
      <Pagination
        page={1}
        totalPages={3}
        totalItems={28}
        onPageChange={onPageChange}
      />,
    );

    const prev = screen.getByRole("button", { name: "Previous" });
    const next = screen.getByRole("button", { name: "Next" });
    expect(prev).toBeDisabled();
    expect(next).toBeEnabled();

    const user = userEvent.setup();
    await user.click(next);
    expect(onPageChange).toHaveBeenCalledWith(2);

    rerender(
      <Pagination
        page={3}
        totalPages={3}
        totalItems={28}
        onPageChange={onPageChange}
      />,
    );
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("toggles PasswordInput visibility between password and text", async () => {
    render(
      <div>
        <label htmlFor="pwd-test">Account password</label>
        <PasswordInput id="pwd-test" defaultValue="Secret123!" />
      </div>,
    );

    const input = screen.getByLabelText("Account password") as HTMLInputElement;
    expect(input.type).toBe("password");

    const toggle = screen.getByRole("button", { name: /show password/i });
    const user = userEvent.setup();
    await user.click(toggle);
    expect(input.type).toBe("text");
    expect(screen.getByRole("button", { name: /hide password/i })).toBeInTheDocument();
  });

  it("renders sold-out EventDetailsPage cleanly and prevents booking submission", async () => {
    const soldOutEvent: EventRecord = {
      id: "evt-sold",
      eventCode: "SOLD-01",
      name: "Sold Out Symposium",
      description: "Waitlist closed.",
      venue: "Delhi Convention Hall",
      category: "CONFERENCE",
      startsAt: futureStart,
      ticketPriceMinor: 200000,
      totalSeats: 50,
      availableSeats: 0,
      imageUrl: null,
      createdBy: "admin-1",
      deletedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, data: soldOutEvent }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <MemoryRouter initialEntries={["/events/evt-sold"]}>
            <Routes>
              <Route path="/events/:id" element={<EventDetailsPage />} />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: "Sold Out Symposium" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  });

  it("recovers EventDetailsPage when API fails and user retries", async () => {
    const recoveredEvent: EventRecord = {
      id: "evt-rec",
      eventCode: "REC-01",
      name: "Recovered Jazz Showcase",
      description: "Live performance.",
      venue: "JLN Auditorium",
      category: "CONCERT",
      startsAt: futureStart,
      ticketPriceMinor: 100000,
      totalSeats: 80,
      availableSeats: 40,
      imageUrl: null,
      createdBy: "admin-1",
      deletedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ success: false, error: { code: "SERVER_ERROR", message: "Upstream glitch" } }),
          { status: 500, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, data: recoveredEvent }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <MemoryRouter initialEntries={["/events/evt-rec"]}>
            <Routes>
              <Route path="/events/:id" element={<EventDetailsPage />} />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText(/Event unavailable/i)).toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByRole("heading", { name: "Recovered Jazz Showcase" })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
