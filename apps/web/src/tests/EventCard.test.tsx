import type { EventRecord } from "@eventra/shared";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { EventCard } from "../features/events/EventCard.js";

function makeEvent(overrides: Partial<EventRecord> = {}): EventRecord {
  return {
    id: "evt-1",
    eventCode: "CONF-01",
    name: "Cloudflare Edge Summit",
    description: "Building edge-native full-stack applications.",
    venue: "KTPO Bengaluru",
    category: "CONFERENCE",
    startsAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
    ticketPriceMinor: 150000,
    totalSeats: 100,
    availableSeats: 45,
    imageUrl: null,
    createdBy: "admin-1",
    deletedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("EventCard", () => {
  it("renders event details, INR price, and active Book tickets link when available", () => {
    render(
      <MemoryRouter>
        <EventCard event={makeEvent()} />
      </MemoryRouter>,
    );

    expect(screen.getByText("Cloudflare Edge Summit")).toBeInTheDocument();
    expect(screen.getByText("KTPO Bengaluru")).toBeInTheDocument();
    expect(screen.getByText("₹1,500")).toBeInTheDocument();
    expect(screen.getByText("45 available")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Book tickets" })).toHaveAttribute("href", "/events/evt-1");
  });

  it("disables booking button when sold out or started", () => {
    const { rerender } = render(
      <MemoryRouter>
        <EventCard event={makeEvent({ availableSeats: 0 })} />
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();

    rerender(
      <MemoryRouter>
        <EventCard
          event={makeEvent({
            startsAt: new Date(Date.now() - 3_600_000).toISOString(),
            availableSeats: 20,
          })}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: "Started" })).toBeDisabled();
  });
});
