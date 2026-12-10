import type { EventRecord } from "@eventra/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EventCard } from "../features/events/EventCard.js";
import { EventsPage } from "../pages/EventsPage.js";

const baseEvent: EventRecord = {
  id: "evt-reg-1",
  eventCode: "REG-2027",
  name: "Systems Engineering Symposium",
  description: "Deep systems architecture track.",
  venue: "KTPO Convention Center, Whitefield Outer Ring Road, Bengaluru",
  category: "CONFERENCE",
  startsAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
  ticketPriceMinor: 199900,
  totalSeats: 120,
  availableSeats: 42,
  imageUrl: "/images/events/technology/india-edge-cloud-summit.webp",
  createdBy: "adm-1",
  deletedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("Eventra 2.0 UI/UX Audit Regression Suite", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("UX-001 & UX-002 & UX-003: renders valid single link without nested button, updates artwork on prop change, and exposes full venue title", () => {
    const { container, rerender } = render(
      <MemoryRouter>
        <EventCard event={baseEvent} />
      </MemoryRouter>,
    );

    // No nested interactive button inside any anchor
    const nestedButtons = container.querySelectorAll("a button");
    expect(nestedButtons.length).toBe(0);

    // Full venue accessible via title attribute
    expect(screen.getByTitle(baseEvent.venue)).toBeInTheDocument();

    // Artwork updates cleanly when event prop changes
    rerender(
      <MemoryRouter>
        <EventCard
          event={{
            ...baseEvent,
            category: "CONCERT",
            imageUrl: "/images/events/music/monsoon-acoustic-sessions.webp",
          }}
        />
      </MemoryRouter>,
    );
    const img = screen.getByRole("img", { name: baseEvent.name });
    expect(img).toHaveAttribute("src", "/images/events/music/monsoon-acoustic-sessions-800.webp");

    // Loop-free error recovery: event photo -> category photo -> universal fallback
    fireEvent.error(img);
    expect(img).toHaveAttribute("src", "/images/categories/concert-800.webp");
    fireEvent.error(img);
    expect(img).toHaveAttribute("src", "/images/branding/universal-fallback-800.webp");
    fireEvent.error(img);
    expect(img).toHaveAttribute("src", "/images/branding/universal-fallback-800.webp");
  });

  it("UX-004 & UX-005: exposes aria-pressed category controls, removable filter chips, and syncs search input on URL back/forward navigation", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            events: [baseEvent],
            pagination: { page: 1, limit: 12, totalItems: 1, totalPages: 1 },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    function HistoryControl() {
      const navigate = useNavigate();
      return (
        <button type="button" onClick={() => navigate("/events?q=RestoredQuery&category=CONCERT")}>
          Simulate History Jump
        </button>
      );
    }

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={["/events?q=Initial&category=CONFERENCE"]}>
          <HistoryControl />
          <EventsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    // Category buttons must advertise aria-pressed state
    const confBtn = await screen.findByRole("button", { name: "Conference" });
    expect(confBtn).toHaveAttribute("aria-pressed", "true");

    // Individually removable active filter chip exists for q="Initial"
    expect(
      screen.getByRole("button", { name: /Remove Search: Initial filter/i }),
    ).toBeInTheDocument();

    // Simulate browser history navigation changing URL query params
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Simulate History Jump" }));

    await waitFor(() => {
      expect(screen.getByLabelText("Search events by name, venue, or code")).toHaveValue(
        "RestoredQuery",
      );
    });
    expect(screen.getByRole("button", { name: "Concert" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
