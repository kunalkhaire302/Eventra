import { CATEGORY_LABELS, EVENT_CATEGORIES, type EventCategory } from "@eventra/shared";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarX,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Ticket,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CategoryChip, FilterChip } from "../components/ui/Badge.js";
import { Button, LinkButton } from "../components/ui/Button.js";
import { EmptyState, ErrorState } from "../components/ui/Feedback.js";
import { Input, Select } from "../components/ui/Input.js";
import { Pagination } from "../components/ui/Navigation.js";
import { EventCardSkeleton } from "../components/ui/Skeleton.js";
import { CuratedCollections } from "../features/events/CuratedCollections.js";
import { UpcomingExperiences } from "../features/events/UpcomingExperiences.js";
import {
  AUTH_EDITORIAL_IMAGE,
  AUTH_EDITORIAL_SRCSET,
} from "../lib/eventImages.js";
import { queryKeys, type EventSearchQueryParams } from "../lib/queryKeys.js";
import { eventsService } from "../services/eventsService.js";

export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const venue = searchParams.get("venue") ?? "";
  const startDate = searchParams.get("startDate") ?? "";
  const endDate = searchParams.get("endDate") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const availableOnly = searchParams.get("availableOnly") === "true";
  const sort = (searchParams.get("sort") as EventSearchQueryParams["sort"]) || "date_asc";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [searchDraft, setSearchDraft] = useState(q);
  const [showFilters, setShowFilters] = useState(false);
  const prevUrlQRef = useRef(q);

  useEffect(() => {
    if (prevUrlQRef.current !== q) {
      prevUrlQRef.current = q;
      setSearchDraft(q);
    }
  }, [q]);

  useEffect(() => {
    const trimmed = searchDraft.trim();
    if (trimmed === q) return;
    const timer = window.setTimeout(() => {
      prevUrlQRef.current = trimmed;
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) {
          next.set("q", trimmed);
        } else {
          next.delete("q");
        }
        next.set("page", "1");
        return next;
      });
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchDraft, q, setSearchParams]);

  const updateParam = (key: string, value: string | boolean) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === "" || value === false) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
      if (key !== "page") {
        next.set("page", "1");
      }
      return next;
    });
  };

  const clearFilters = () => {
    prevUrlQRef.current = "";
    setSearchDraft("");
    setSearchParams(new URLSearchParams());
  };

  const rangeValidationError = (() => {
    if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
      return "Minimum price cannot exceed maximum price.";
    }
    if (startDate && endDate && Date.parse(startDate) > Date.parse(endDate)) {
      return "Start date cannot be after end date.";
    }
    return null;
  })();

  const filters: EventSearchQueryParams = {
    q: q || undefined,
    category: category || undefined,
    venue: venue || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    minPrice: minPrice || undefined,
    maxPrice: maxPrice || undefined,
    availableOnly: availableOnly || undefined,
    sort,
    page,
    limit: 12,
  };

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: queryKeys.events.search(filters),
    queryFn: ({ signal }) => eventsService.search(filters, signal),
    enabled: !rangeValidationError,
  });

  const activeFilterItems: Array<{ key: string; label: string; clear: () => void }> = [];
  if (q) {
    activeFilterItems.push({
      key: "q",
      label: `Search: ${q}`,
      clear: () => {
        prevUrlQRef.current = "";
        setSearchDraft("");
        updateParam("q", "");
      },
    });
  }
  if (category) {
    const label = CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] ?? category;
    activeFilterItems.push({
      key: "category",
      label: `Category: ${label}`,
      clear: () => updateParam("category", ""),
    });
  }
  if (venue) {
    activeFilterItems.push({
      key: "venue",
      label: `Venue: ${venue}`,
      clear: () => updateParam("venue", ""),
    });
  }
  if (minPrice) {
    activeFilterItems.push({
      key: "minPrice",
      label: `Min ₹${minPrice}`,
      clear: () => updateParam("minPrice", ""),
    });
  }
  if (maxPrice) {
    activeFilterItems.push({
      key: "maxPrice",
      label: `Max ₹${maxPrice}`,
      clear: () => updateParam("maxPrice", ""),
    });
  }
  if (startDate) {
    activeFilterItems.push({
      key: "startDate",
      label: `From ${startDate}`,
      clear: () => updateParam("startDate", ""),
    });
  }
  if (endDate) {
    activeFilterItems.push({
      key: "endDate",
      label: `To ${endDate}`,
      clear: () => updateParam("endDate", ""),
    });
  }
  if (availableOnly) {
    activeFilterItems.push({
      key: "availableOnly",
      label: "Available seats only",
      clear: () => updateParam("availableOnly", false),
    });
  }

  const advancedFilterCount = [venue, minPrice, maxPrice, startDate, endDate, availableOnly].filter(
    Boolean,
  ).length;
  const hasActiveFilters = activeFilterItems.length > 0;
  const isEditorialBrowse = !hasActiveFilters && page === 1 && !rangeValidationError;

  const handleSelectCollection = (cat: EventCategory) => {
    updateParam("category", cat);
    document.getElementById("experience-calendar")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-[var(--color-bg)]">
      {/* Section A: Cinematic Velvet Black Editorial Opening */}
      {isEditorialBrowse ? (
        <section
          aria-label="Editorial introduction"
          className="relative overflow-hidden border-b border-[var(--color-dark-border)] bg-[var(--color-velvet)] text-[var(--color-dark-fg)]"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-14">
            <div className="space-y-5 lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-champagne)]">
                The Experience Edit · Curated Season
              </p>

              <h1 className="font-editorial text-[clamp(2.25rem,4.6vw,4.4rem)] font-semibold leading-[1.03] tracking-tight text-[var(--color-dark-fg)]">
                Life happens outside the{" "}
                <em className="italic text-[var(--color-champagne)]">ordinary.</em>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-[var(--color-dark-muted)] sm:text-base">
                Discover experiences worth being there for. Concerts, technical summits, live theatre, and stadium fixtures with live atomic seat allocations.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#experience-calendar"
                  className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-champagne)] px-5 py-2.5 text-sm font-semibold text-[var(--color-velvet)] transition-colors hover:bg-[var(--color-champagne-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-champagne)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-velvet)]"
                >
                  Explore experiences
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <LinkButton
                  to="/bookings"
                  variant="velvet"
                  size="lg"
                  className="bg-[var(--color-plum)]/80"
                >
                  <Ticket className="h-4 w-4 text-[var(--color-champagne)]" aria-hidden="true" />
                  My Passes
                </LinkButton>
              </div>
            </div>

            <div className="hidden lg:col-span-5 lg:block">
              <div className="relative overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-dark-border)] bg-[var(--color-plum)] p-2 shadow-[var(--shadow-md)]">
                <img
                  src={AUTH_EDITORIAL_IMAGE}
                  srcSet={AUTH_EDITORIAL_SRCSET}
                  sizes="(min-width: 1024px) 38vw, 0px"
                  alt=""
                  aria-hidden="true"
                  width={1600}
                  height={1200}
                  loading="eager"
                  fetchPriority="high"
                  decoding="sync"
                  className="aspect-[16/10] w-full rounded-[var(--radius-xs)] object-cover"
                />
                <div className="mt-2 flex items-center justify-between px-1 pb-0.5 text-[11px] text-[var(--color-dark-muted)]">
                  <span className="truncate font-medium text-[var(--color-dark-fg)]">
                    Velvet Noir · Curated Live Programme
                  </span>
                  <span className="shrink-0 font-semibold uppercase tracking-wider text-[var(--color-champagne)]">
                    {data ? `${data.pagination.totalItems} Live` : "Season 2027"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="border-b border-[var(--color-dark-border)] bg-[var(--color-velvet)] py-6 text-[var(--color-dark-fg)]">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-4 sm:flex-row sm:items-end sm:px-6 lg:px-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-champagne)]">
                The Experience Edit · Filtered View
              </p>
              <h1 className="mt-1 font-editorial text-2xl font-semibold text-[var(--color-dark-fg)] sm:text-3xl">
                Life happens outside the ordinary.
              </h1>
            </div>
            <p className="text-xs text-[var(--color-dark-muted)]">
              Showing curated matches prioritized directly below.
            </p>
          </div>
        </section>
      )}

      {/* Section B: Open Architectural Experience Finder */}
      <section
        id="experience-finder"
        aria-label="Search and filter events"
        className="border-b border-[var(--color-border-strong)] bg-[var(--color-bg)] py-6"
      >
        <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-bordeaux)]"
                aria-hidden="true"
              />
              <label htmlFor="event-search-input" className="sr-only">
                Search events by name, venue, or code
              </label>
              <Input
                id="event-search-input"
                type="search"
                placeholder="What do you feel like experiencing?"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
              <label htmlFor="sort-select" className="sr-only">
                Sort events
              </label>
              <Select
                id="sort-select"
                fullWidth={false}
                value={sort}
                onChange={(e) => updateParam("sort", e.target.value)}
                className="min-w-[170px]"
              >
                <option value="date_asc">Soonest first</option>
                <option value="date_desc">Latest first</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </Select>

              <Button
                variant={showFilters || advancedFilterCount > 0 ? "primary" : "outline"}
                onClick={() => setShowFilters((v) => !v)}
                aria-expanded={showFilters}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Filters</span>
                {advancedFilterCount > 0 && (
                  <span className="rounded-[var(--radius-sm)] bg-[var(--color-champagne)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--color-velvet)] tabular-nums">
                    {advancedFilterCount}
                  </span>
                )}
              </Button>

              {hasActiveFilters && (
                <Button variant="ghost" onClick={clearFilters}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset
                </Button>
              )}
            </div>
          </div>

          {/* Horizontal underline category selector & live count */}
          <div className="flex flex-col justify-between gap-3 border-b border-[var(--color-border)] md:flex-row md:items-center">
            <div
              className="flex flex-wrap gap-1"
              role="group"
              aria-label="Filter by category"
            >
              <CategoryChip
                label="All categories"
                active={category === ""}
                onClick={() => updateParam("category", "")}
              />
              {EVENT_CATEGORIES.map((cat) => (
                <CategoryChip
                  key={cat}
                  label={CATEGORY_LABELS[cat]}
                  active={category === cat}
                  onClick={() => updateParam("category", category === cat ? "" : cat)}
                />
              ))}
            </div>

            <div
              aria-live="polite"
              className="pb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-muted)] tabular-nums md:pb-0"
            >
              {rangeValidationError ? (
                <span className="text-[var(--color-danger-fg)]">Adjust filter range</span>
              ) : data ? (
                <span className="text-[var(--color-bordeaux)]">
                  {`${data.pagination.totalItems} upcoming event${data.pagination.totalItems === 1 ? "" : "s"}`}
                  {isFetching && !isLoading ? " · Updating" : ""}
                </span>
              ) : (
                <span>Loading events...</span>
              )}
            </div>
          </div>

          {showFilters && (
            <div className="grid gap-4 border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label
                  htmlFor="filter-venue"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]"
                >
                  Venue / City
                </label>
                <Input
                  id="filter-venue"
                  placeholder="e.g. Bengaluru"
                  value={venue}
                  onChange={(e) => updateParam("venue", e.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div>
                <label
                  htmlFor="filter-min-price"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]"
                >
                  Min price (₹)
                </label>
                <Input
                  id="filter-min-price"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={minPrice}
                  hasError={Boolean(minPrice && maxPrice && Number(minPrice) > Number(maxPrice))}
                  onChange={(e) => updateParam("minPrice", e.target.value)}
                  className="mt-1.5 tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="filter-max-price"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]"
                >
                  Max price (₹)
                </label>
                <Input
                  id="filter-max-price"
                  type="number"
                  min={0}
                  placeholder="5000"
                  value={maxPrice}
                  hasError={Boolean(minPrice && maxPrice && Number(minPrice) > Number(maxPrice))}
                  onChange={(e) => updateParam("maxPrice", e.target.value)}
                  className="mt-1.5 tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="filter-start-date"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]"
                >
                  From date
                </label>
                <Input
                  id="filter-start-date"
                  type="date"
                  value={startDate}
                  hasError={Boolean(startDate && endDate && Date.parse(startDate) > Date.parse(endDate))}
                  onChange={(e) => updateParam("startDate", e.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div>
                <label
                  htmlFor="filter-end-date"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]"
                >
                  To date
                </label>
                <Input
                  id="filter-end-date"
                  type="date"
                  value={endDate}
                  hasError={Boolean(startDate && endDate && Date.parse(startDate) > Date.parse(endDate))}
                  onChange={(e) => updateParam("endDate", e.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-5">
                <label className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 text-sm font-medium text-[var(--color-fg)]">
                  <input
                    type="checkbox"
                    checked={availableOnly}
                    onChange={(e) => updateParam("availableOnly", e.target.checked)}
                    className="h-4 w-4 rounded-[var(--radius-xs)] border-[var(--color-border-strong)] accent-[var(--color-bordeaux)]"
                  />
                  Show only events with seats available
                </label>
              </div>
            </div>
          )}

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
                Active filters:
              </span>
              {activeFilterItems.map((chip) => (
                <FilterChip key={chip.key} label={chip.label} onRemove={chip.clear} />
              ))}
            </div>
          )}

          {rangeValidationError && (
            <div
              role="alert"
              className="rounded-[var(--radius-md)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-4 py-2.5 text-sm font-medium text-[var(--color-danger-fg)]"
            >
              {rangeValidationError}
            </div>
          )}
        </div>
      </section>

      {/* Section C: Asymmetric Curated Collections (shown when browsing unfiltered page 1) */}
      {isEditorialBrowse && <CuratedCollections onSelectCategory={handleSelectCollection} />}

      {/* Section D: Multi-Scale Upcoming Experiences */}
      <section
        id="experience-calendar"
        aria-labelledby="upcoming-experiences-heading"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="mb-6 flex flex-col justify-between gap-2 border-b border-[var(--color-border-strong)] pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-bordeaux)]">
              Live Programme
            </p>
            <h2
              id="upcoming-experiences-heading"
              className="mt-1 font-editorial text-2xl font-semibold text-[var(--color-fg)] sm:text-3xl"
            >
              {hasActiveFilters ? "Matching experiences" : "Upcoming experiences"}
            </h2>
          </div>
          {data && (
            <p className="text-xs text-[var(--color-fg-muted)] tabular-nums">
              {data.events.length} shown on page {data.pagination.page}
            </p>
          )}
        </div>

        {isLoading && !rangeValidationError && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <EventCardSkeleton key={idx} />
            ))}
          </div>
        )}

        {isError && !rangeValidationError && (
          <ErrorState
            title="Could not load events"
            message={error instanceof Error ? error.message : "Please try again."}
            onRetry={() => refetch()}
          />
        )}

        {!isLoading && !isError && !rangeValidationError && data && data.events.length === 0 && (
          <EmptyState
            icon={<CalendarX className="h-6 w-6" aria-hidden="true" />}
            title="No matching upcoming events"
            description="Try widening your search keywords, switching category, or adjusting your price and date bounds."
            action={
              hasActiveFilters ? (
                <Button onClick={clearFilters} variant="outline">
                  Clear all filters
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && !rangeValidationError && data && data.events.length > 0 && (
          <div className="space-y-8">
            <UpcomingExperiences events={data.events} isEditorialBrowse={isEditorialBrowse} />

            <Pagination
              page={data.pagination.page}
              totalPages={data.pagination.totalPages}
              totalItems={data.pagination.totalItems}
              onPageChange={(nextPage) => updateParam("page", String(nextPage))}
              label="Event pagination"
            />
          </div>
        )}
      </section>

      {/* Section E: Restrained Discovery Closing Rail */}
      <section className="border-t border-[var(--color-dark-border)] bg-[var(--color-plum)] text-[var(--color-dark-fg)]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-champagne)]">
              Remember Everything
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--color-dark-fg)]">
              Ready to revisit reserved passes or explore everything?
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {hasActiveFilters ? (
              <Button variant="champagne" onClick={clearFilters}>
                View full programme
              </Button>
            ) : (
              <a
                href="#experience-finder"
                className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-champagne)] px-4 py-2 text-sm font-semibold text-[var(--color-velvet)] transition-colors hover:bg-[var(--color-champagne-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-champagne)]"
              >
                Refine search
              </a>
            )}
            <LinkButton
              to="/bookings"
              variant="velvet"
              className="border-[var(--color-dark-border)]"
            >
              Open My Passes
            </LinkButton>
          </div>
        </div>
      </section>
    </div>
  );
}
