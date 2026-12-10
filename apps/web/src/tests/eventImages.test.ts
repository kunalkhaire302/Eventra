import { describe, expect, it } from "vitest";
import {
  getCategoryFallbackImage,
  getEventImageSrcSet,
  getNextFallbackImage,
  resolveEventImage,
  toVariantPath,
  UNIVERSAL_FALLBACK_IMAGE,
} from "../lib/eventImages.js";

describe("eventImages utility & loop-free fallback chain", () => {
  it("preserves custom external admin URLs without altering src or synthesizing external srcSet", () => {
    const customUrl = "https://cdn.example.org/banner-custom.jpg";
    expect(resolveEventImage(customUrl, "CONFERENCE", "card")).toBe(customUrl);
    expect(resolveEventImage(customUrl, "CONFERENCE", "thumb")).toBe(customUrl);
    expect(getEventImageSrcSet(customUrl)).toBeUndefined();
  });

  it("derives responsive WebP variants and srcSet for managed local Eventra photography", () => {
    const base = "/images/events/music/monsoon-acoustic-sessions.webp";
    expect(toVariantPath(base, "hero")).toBe(base);
    expect(toVariantPath(base, "card")).toBe(
      "/images/events/music/monsoon-acoustic-sessions-800.webp",
    );
    expect(toVariantPath(base, "thumb")).toBe(
      "/images/events/music/monsoon-acoustic-sessions-320.webp",
    );
    expect(getEventImageSrcSet(base)).toBe(
      "/images/events/music/monsoon-acoustic-sessions-320.webp 320w, /images/events/music/monsoon-acoustic-sessions-800.webp 800w, /images/events/music/monsoon-acoustic-sessions.webp 1600w",
    );
  });

  it("falls back missing, blank, or legacy SVG URLs to local category WebP photography", () => {
    expect(resolveEventImage(null, "SPORTS", "card")).toBe("/images/categories/sports-800.webp");
    expect(resolveEventImage("   ", "THEATRE", "thumb")).toBe("/images/categories/theatre-320.webp");
    expect(resolveEventImage("/images/events/concert.svg", "CONCERT", "hero")).toBe(
      "/images/categories/concert.webp",
    );
  });

  it("steps deterministically from failed custom -> category -> universal fallback -> null (zero loop)", () => {
    const failedCustom = "https://broken.example.com/photo.jpg";
    const step1 = getNextFallbackImage(failedCustom, "WORKSHOP", "card");
    expect(step1).toBe(getCategoryFallbackImage("WORKSHOP", "card"));

    const step2 = getNextFallbackImage(step1!, "WORKSHOP", "card");
    expect(step2).toBe(toVariantPath(UNIVERSAL_FALLBACK_IMAGE, "card"));

    const step3 = getNextFallbackImage(step2!, "WORKSHOP", "card");
    expect(step3).toBeNull();
  });
});
