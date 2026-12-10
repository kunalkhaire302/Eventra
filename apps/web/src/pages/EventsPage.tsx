import { CATEGORY_LABELS, EVENT_CATEGORIES } from "@eventra/shared";
import { useQuery } from "@tanstack/react-query";
import { CalendarX, RotateCcw, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CategoryChip, FilterChip } from "../components/ui/Badge.js";
import { Button } from "../components/ui/Button.js";
import { EmptyState, ErrorState } from "../components/ui/Feedback.js";
import { Input, Select } from "../components/ui/Input.js";
import { Pagination } from "../components/ui/Navigation.js";
import { EventCardSkeleton } from "../components/ui/Skeleton.js";
import { EventCard } from "../features/events/EventCard.js";
import { AUTH_EDITORIAL_IMAGE, AUTH_EDITORIAL_SRCSET } from "../lib/eventImages.js";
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

  // Sync URL query back to searchDraft on browser Back/Forward or external reset
  useEffect(() => {
    if (prevUrlQRef.current !== q) {
      prevUrlQRef.current = q;
      setSearchDraft(q);
    }
  }, [q]);

  // Debounce user-typed searchDraft into URL params without overwriting restored URLs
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

  return (
    <div className="space-y-6">
      {/* Compact Midnight Botanical editorial intro */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--color-midnight-pine)] bg-[var(--color-midnight-pine)] px-6 py-7 text-white shadow-[var(--shadow-sm)] sm:px-8">
        <img
          src={AUTH_EDITORIAL_IMAGE}
          srcSet={AUTH_EDITORIAL_SRCSET}
          sizes="100vw"
          alt=""
          aria-hidden="true"
          width={1600}
          height={1200}
          loading="eager"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#102B25]/95 via-[#102B25]/85 to-[#102B25]/92"
        />
        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-lime)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--color-midnight-pine)]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Live Marketplace
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Find your next experience.
            </h1>
            <p className="max-w-2xl text-sm text-white/80 sm:text-base">
              Browse upcoming concerts, technology conferences, theatre, workshops, and sporting fixtures with live seat inventory.
            </p>
          </div>

          <div
            aria-live="polite"
            className="shrink-0 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white tabular-nums"
          >
            {rangeValidationError ? (
              <span className="font-semibold text-[var(--color-accent-lime)]">
                Adjust filter range
              </span>
            ) : data ? (
              <span className="font-semibold text-[var(--color-accent-lime)]">
                {`${data.pagination.totalItems} upcoming event${data.pagination.totalItems === 1 ? "" : "s"}`}
                {isFetching && !isLoading ? " • Updating" : ""}
              </span>
            ) : (
              <span>Loading events...</span>
            )}
          </div>
        </div>
      </section>

      {/* Search, categories & progressive filters */}
      <section
        aria-label="Search and filter events"
        className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)] sm:p-5"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-fg-muted)]"
              aria-hidden="true"
            />
            <label htmlFor="event-search-input" className="sr-only">
              Search events by name, venue, or code
            </label>
            <Input
              id="event-search-input"
              type="search"
              placeholder="Search by event name, venue, or code..."
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="sort-select" className="sr-only">
              Sort events
            </label>
            <Select
              id="sort-select"
              value={sort}
              onChange={(e) => updateParam("sort", e.target.value)}
              className="w-auto min-w-[165px]"
            >
              <option value="date_asc">Soonest first</option>
              <option value="date_desc">Latest first</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </Select>

            <Button
              variant={showFilters || advancedFilterCount > 0 ? "secondary" : "outline"}
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Filters</span>
              {advancedFilterCount > 0 && (
                <span className="rounded-full bg-[var(--color-midnight-pine)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--color-accent-lime)] tabular-nums">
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

        <div
          className="flex flex-wrap gap-2"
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

        {showFilters && (
          <div className="grid gap-4 border-t border-[var(--color-border)] pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="filter-venue" className="block text-xs font-medium text-[var(--color-fg-muted)]">
                Venue / City
              </label>
              <Input
                id="filter-venue"
                placeholder="e.g. Bengaluru"
                value={venue}
                onChange={(e) => updateParam("venue", e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="filter-min-price" className="block text-xs font-medium text-[var(--color-fg-muted)]">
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
                className="mt-1 tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="filter-max-price" className="block text-xs font-medium text-[var(--color-fg-muted)]">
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
                className="mt-1 tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="filter-start-date" className="block text-xs font-medium text-[var(--color-fg-muted)]">
                From date
              </label>
              <Input
                id="filter-start-date"
                type="date"
                value={startDate}
                hasError={Boolean(startDate && endDate && Date.parse(startDate) > Date.parse(endDate))}
                onChange={(e) => updateParam("startDate", e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="filter-end-date" className="block text-xs font-medium text-[var(--color-fg-muted)]">
                To date
              </label>
              <Input
                id="filter-end-date"
                type="date"
                value={endDate}
                hasError={Boolean(startDate && endDate && Date.parse(startDate) > Date.parse(endDate))}
                onChange={(e) => updateParam("endDate", e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-5">
              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 text-sm font-medium text-[var(--color-fg)]">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => updateParam("availableOnly", e.target.checked)}
                  className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)]"
                />
                Show only events with seats available
              </label>
            </div>
          </div>
        )}

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-3">
            <span className="text-xs font-medium text-[var(--color-fg-muted)]">Active filters:</span>
            {activeFilterItems.map((chip) => (
              <FilterChip key={chip.key} label={chip.label} onRemove={chip.clear} />
            ))}
          </div>
        )}

        {rangeValidationError && (
          <div
            role="alert"
            className="rounded-lg border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)]/60 px-3.5 py-2.5 text-sm font-medium text-[#991B1B]"
          >
            {rangeValidationError}
          </div>
        )}
      </section>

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
          description="Try broadening your search keywords, category, or price range."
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
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.events.map((evt, index) => (
              <EventCard key={evt.id} event={evt} priority={index < 3} />
            ))}
          </div>

          <Pagination
            page={data.pagination.page}
            totalPages={data.pagination.totalPages}
            totalItems={data.pagination.totalItems}
            onPageChange={(nextPage) => updateParam("page", String(nextPage))}
            label="Event pagination"
          />
        </>
      )}
    </div>
  );
}
