export function formatInrFromMinor(minorUnits: number): string {
  const rupees = minorUnits / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: minorUnits % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function formatEventDateTime(isoUtc: string): string {
  const date = new Date(isoUtc);
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function getEventAvailabilityState(
  availableSeats: number,
  totalSeats: number,
  startsAtIso: string,
  nowMs: number = Date.now(),
): "STARTED" | "SOLD_OUT" | "LIMITED" | "AVAILABLE" {
  if (Date.parse(startsAtIso) <= nowMs) {
    return "STARTED";
  }
  if (availableSeats <= 0) {
    return "SOLD_OUT";
  }
  if (availableSeats <= 10 || availableSeats / Math.max(totalSeats, 1) <= 0.15) {
    return "LIMITED";
  }
  return "AVAILABLE";
}
