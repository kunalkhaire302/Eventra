import type { EventRecord } from "@eventra/shared";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AddSeatsDialog } from "../features/admin/AddSeatsDialog.js";

const event: EventRecord = {
  id: "evt-admin-1",
  eventCode: "ADM-1",
  name: "Systems Conf",
  description: "Conference description.",
  venue: "Delhi",
  category: "CONFERENCE",
  startsAt: new Date(Date.now() + 10 * 86_400_000).toISOString(),
  ticketPriceMinor: 100000,
  totalSeats: 100,
  availableSeats: 30,
  imageUrl: null,
  createdBy: "admin-1",
  deletedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("AddSeatsDialog", () => {
  it("previews expected total and available capacity and submits positive seats", async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(
      <AddSeatsDialog event={event} open onOpenChange={vi.fn()} onConfirm={onConfirm} />,
    );

    const user = userEvent.setup();
    const input = screen.getByLabelText("Additional seats");
    await user.clear(input);
    await user.type(input, "50");

    expect(screen.getByText("150")).toBeInTheDocument();
    expect(screen.getByText("80")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add seats" }));
    expect(onConfirm).toHaveBeenCalledWith("evt-admin-1", 50);
  });
});
