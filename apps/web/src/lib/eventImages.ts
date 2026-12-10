import type { EventCategory } from "@eventra/shared";

export type ImageVariant = "hero" | "card" | "thumb";

export const UNIVERSAL_FALLBACK_IMAGE = "/images/branding/universal-fallback.webp";

export const AUTH_EDITORIAL_IMAGE = "/images/auth/editorial-stage.webp";
export const AUTH_EDITORIAL_SRCSET =
  "/images/auth/editorial-stage-800.webp 800w, /images/auth/editorial-stage.webp 1600w";

const CATEGORY_ARTWORK: Record<EventCategory, string> = {
  CONCERT: "/images/categories/concert.webp",
  CONFERENCE: "/images/categories/conference.webp",
  SPORTS: "/images/categories/sports.webp",
  THEATRE: "/images/categories/theatre.webp",
  WORKSHOP: "/images/categories/workshop.webp",
  FESTIVAL: "/images/categories/festival.webp",
  OTHER: "/images/categories/other.webp",
};

const LEGACY_SVG_PATTERN = /^\/images\/events\/[a-z]+\.svg$/i;
const LOCAL_EVENTRA_WEBP_PATTERN = /^(\/images\/(?:events\/.+|categories\/[^/]+|branding\/[^/]+))\.webp$/;

/**
 * Formats a managed Eventra local WebP asset path to a specific responsive variant (`hero` 1600w,
 * `card` 800w, `thumb` 320w). External/custom admin URLs are returned verbatim.
 */
export function toVariantPath(src: string, variant: ImageVariant = "hero"): string {
  if (variant === "hero") return src;
  const normalized = src.replace(/-(?:800|320)\.webp$/, ".webp");
  const match = normalized.match(LOCAL_EVENTRA_WEBP_PATTERN);
  if (!match) return src;
  const suffix = variant === "thumb" ? "-320.webp" : "-800.webp";
  return `${match[1]}${suffix}`;
}

export function getEventImageSrcSet(src: string): string | undefined {
  const normalized = src.replace(/-(?:800|320)\.webp$/, ".webp");
  const match = normalized.match(LOCAL_EVENTRA_WEBP_PATTERN);
  if (!match) return undefined;
  const base = match[1];
  return `${base}-320.webp 320w, ${base}-800.webp 800w, ${base}.webp 1600w`;
}

export function getCategoryFallbackImage(
  category: EventCategory,
  variant: ImageVariant = "hero",
): string {
  const base = CATEGORY_ARTWORK[category] ?? UNIVERSAL_FALLBACK_IMAGE;
  return toVariantPath(base, variant);
}

export function resolveEventImage(
  imageUrl: string | null | undefined,
  category: EventCategory,
  variant: ImageVariant = "hero",
): string {
  const trimmed = imageUrl?.trim();
  if (trimmed && trimmed.length > 0 && !LEGACY_SVG_PATTERN.test(trimmed)) {
    return toVariantPath(trimmed, variant);
  }
  return getCategoryFallbackImage(category, variant);
}

/**
 * Loop-free error fallback progression:
 *   custom/event image -> local category photograph -> universal Eventra fallback -> null (stop).
 */
export function getNextFallbackImage(
  currentSrc: string,
  category: EventCategory,
  variant: ImageVariant = "hero",
): string | null {
  const categoryImg = getCategoryFallbackImage(category, variant);
  const universalImg = toVariantPath(UNIVERSAL_FALLBACK_IMAGE, variant);

  if (currentSrc === universalImg || currentSrc === UNIVERSAL_FALLBACK_IMAGE) {
    return null;
  }
  if (currentSrc === categoryImg || currentSrc === CATEGORY_ARTWORK[category]) {
    return universalImg;
  }
  return categoryImg;
}
