import type { EventCategory } from "@eventra/shared";

const CATEGORY_ARTWORK: Record<EventCategory, string> = {
  CONCERT: "/images/events/concert.svg",
  CONFERENCE: "/images/events/conference.svg",
  SPORTS: "/images/events/sports.svg",
  THEATRE: "/images/events/theatre.svg",
  WORKSHOP: "/images/events/workshop.svg",
  FESTIVAL: "/images/events/festival.svg",
  OTHER: "/images/events/other.svg",
};

export function resolveEventImage(
  imageUrl: string | null | undefined,
  category: EventCategory,
): string {
  if (imageUrl && imageUrl.trim().length > 0) {
    return imageUrl;
  }
  return CATEGORY_ARTWORK[category] ?? "/images/events/other.svg";
}

export function getCategoryFallbackImage(category: EventCategory): string {
  return CATEGORY_ARTWORK[category] ?? "/images/events/other.svg";
}
