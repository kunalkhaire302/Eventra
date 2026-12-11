import type { BookingRecord, EventRecord, PublicUser } from "@eventra/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CustomerLayout } from "../components/layout/CustomerLayout.js";
import { ToastProvider } from "../components/ui/Toast.js";
import { AuthProvider } from "../features/auth/AuthContext.js";
import { TicketPass } from "../features/bookings/TicketPass.js";
import { CuratedCollections } from "../features/events/CuratedCollections.js";
import { UpcomingExperiences } from "../features/events/UpcomingExperiences.js";
import { UnauthorizedPage } from "../pages/UnauthorizedPage.js";

function makeEvent(idx: number, overrides: Partial<EventRecord> = {}): EventRecord {
  return {
    id: `evt-v3-${idx}`,
    eventCode: `VN-2027-${idx}`,
    name: `Velvet Experience ${idx}`,
    description: "Editorial performance showcase under Velvet Noir.",
    venue: `Hall ${idx}, Mumbai`,
    category: idx % 2 === 0 ? "CONCERT" : "THEATRE",
    startsAt: new Date(Date.now() + (idx + 2) * 86_400_000).toISOString(),
    ticketPriceMinor: (idx + 1) * 50000,
    totalSeats: 100,
    availableSeats: idx === 4 ? 0 : idx === 3 ? 2 : 50,
    imageUrl: null,
    createdBy: "admin-1",
    deletedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Eventra 3.0 Velvet Noir Structural Modules", () => {
  it("renders all 7 CuratedCollections from supported categories and dispatches selected category", async () => {
    const onSelect = vi.fn();
    render(<CuratedCollections onSelectCategory={onSelect} />);

    expect(screen.getByText("Live & Loud")).toBeInTheDocument();
    expect(screen.getByText("Ideas in Motion")).toBeInTheDocument();
    expect(screen.getByText("Feel the Energy")).toBeInTheDocument();
    expect(screen.getByText("Make Something")).toBeInTheDocument();
    expect(screen.getByText("After Hours")).toBeInTheDocument();
    expect(screen.getByText("Cultural Festivals")).toBeInTheDocument();
    expect(screen.getByText("Salons & Exhibitions")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Explore Ideas in Motion — Conference/i }));
    expect(onSelect).toHaveBeenCalledWith("CONFERENCE");

    await user.click(screen.getByRole("button", { name: /Explore Cultural Festivals — Festival/i }));
    expect(onSelect).toHaveBeenCalledWith("FESTIVAL");
  });

  it("renders 3-tier UpcomingExperiences (Spotlight Lead, Editorial Pair, and Chronological Programme) and image error fallbacks", () => {
    const events = [makeEvent(1), makeEvent(2), makeEvent(3), makeEvent(4)];
    render(
      <MemoryRouter>
        <UpcomingExperiences events={events} isEditorialBrowse />
      </MemoryRouter>,
    );

    expect(screen.getByText("Featured Next")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Velvet Experience 1" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Velvet Experience 2" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Velvet Experience 3" })).toBeInTheDocument();
    expect(screen.getByText("Chronological Programme")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Velvet Experience 4" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();

    // Trigger image fallback cleanly on ledger row & spotlight images without throw
    const imgs = document.querySelectorAll("img");
    for (const img of imgs) {
      fireEvent.error(img);
    }
  });

  it("loads priority compact TicketPass images eagerly and renders CustomerLayout mobile quick dock", async () => {
    const demoUser: PublicUser = {
      id: "u-v3",
      name: "V3 Member",
      email: "member@eventra.test",
      role: "USER",
      createdAt: new Date().toISOString(),
    };
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { user: demoUser } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const booking: BookingRecord = {
      id: "bk-v3",
      bookingReference: "EVT-VN001",
      userId: "u-v3",
      eventId: "evt-v3-1",
      tickets: 1,
      unitPriceMinor: 120000,
      totalPriceMinor: 120000,
      status: "CONFIRMED",
      bookedAt: new Date().toISOString(),
      cancelledAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      event: {
        id: "evt-v3-1",
        eventCode: "VN-1",
        name: "Nocturne Chamber Session",
        venue: "NCPA Experimental Theatre",
        category: "THEATRE",
        startsAt: new Date(Date.now() + 86_400_000).toISOString(),
        imageUrl: null,
        deletedAt: null,
      },
    };

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={["/bookings"]}>
              <Routes>
                <Route element={<CustomerLayout />}>
                  <Route
                    path="/bookings"
                    element={<TicketPass booking={booking} variant="compact" priority />}
                  />
                </Route>
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    const thumb = screen.getByAltText("Nocturne Chamber Session");
    expect(thumb).toHaveAttribute("loading", "eager");
    expect(await screen.findByRole("navigation", { name: "Mobile quick dock" })).toBeInTheDocument();

    render(
      <MemoryRouter>
        <UnauthorizedPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/administrator privileges for Eventra Studio/i)).toBeInTheDocument();
  });
});
