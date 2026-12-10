import { CATEGORY_LABELS, EVENT_CATEGORIES } from "@eventra/shared";
import { useQuery } from "@tanstack/react-query";
import { CalendarX, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "../components/ui/Button.js";
import { Input } from "../components/ui/Input.js";
import { EventCardSkeleton } from "../components/ui/Skeleton.js";
import { EventCard } from "../features/events/EventCard.js";
import { queryKeys, type EventSearchQueryParams } from "../lib/queryKeys.js";
import { eventsService } from "../services/eventsService.js";

export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchDraft, setSearchDraft] = useState(searchParams.get("q") ?? "");
  const [showFilters, setShowFilters] = useState(false);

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

  // Debounce free-text search into URL searchParams
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchDraft !== q) {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          if (searchDraft.trim()) {
            next.set("q", searchDraft.trim());
          } else {
            next.delete("q");
          }
          next.set("page", "1");
          return next;
        });
      }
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

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.events.search(filters),
    queryFn: ({ signal }) => eventsService.search(filters, signal),
    enabled: !rangeValidationError,
  });

  const hasActiveFilters = Boolean(
    q || category || venue || startDate || endDate || minPrice || maxPrice || availableOnly,
  );

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 border-b border-[#E1E7E3] pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#14251F] sm:text-4xl">
            Find your next experience.
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#65716D] sm:text-base">
            Browse upcoming concerts, technology conferences, workshops, and sporting fixtures with live seat availability.
          </p>
        </div>

        <div className="flex items-center gap-3 text-sm text-[#65716D]">
          <span className="tabular-nums font-medium text-[#14251F]">
            {data ? `${data.pagination.totalItems} upcoming event${data.pagination.totalItems === 1 ? "" : "s"}` : "Loading events..."}
          </span>
        </div>
      </section>

      <section aria-label="Search and filter events" className="space-y-4 rounded-xl border border-[#E1E7E3] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65716D]"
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
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => updateParam("sort", e.target.value)}
              className="min-h-10 rounded-lg border border-[#E1E7E3] bg-white px-3 text-sm text-[#14251F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22634D]"
            >
              <option value="date_asc">Soonest first</option>
              <option value="date_desc">Latest first</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <Button
              variant="outline"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters
            </Button>

            {hasActiveFilters && (
              <Button variant="ghost" onClick={clearFilters}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <button
            type="button"
            onClick={() => updateParam("category", "")}
            className={`min-h-8 rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
              category === ""
                ? "border-[#22634D] bg-[#22634D] text-white"
                : "border-[#E1E7E3] bg-[#F7F7F2] text-[#14251F] hover:bg-[#E1E7E3]/60"
            }`}
          >
            All categories
          </button>
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => updateParam("category", category === cat ? "" : cat)}
              className={`min-h-8 rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                category === cat
                  ? "border-[#22634D] bg-[#22634D] text-white"
                  : "border-[#E1E7E3] bg-[#F7F7F2] text-[#14251F] hover:bg-[#E1E7E3]/60"
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {showFilters && (
          <div className="grid gap-4 border-t border-[#E1E7E3] pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="filter-venue" className="block text-xs font-medium text-[#65716D]">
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
              <label htmlFor="filter-min-price" className="block text-xs font-medium text-[#65716D]">
                Min price (₹)
              </label>
              <Input
                id="filter-min-price"
                type="number"
                min={0}
                placeholder="0"
                value={minPrice}
                onChange={(e) => updateParam("minPrice", e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="filter-max-price" className="block text-xs font-medium text-[#65716D]">
                Max price (₹)
              </label>
              <Input
                id="filter-max-price"
                type="number"
                min={0}
                placeholder="5000"
                value={maxPrice}
                onChange={(e) => updateParam("maxPrice", e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="filter-start-date" className="block text-xs font-medium text-[#65716D]">
                From date
              </label>
              <Input
                id="filter-start-date"
                type="date"
                value={startDate}
                onChange={(e) => updateParam("startDate", e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="filter-end-date" className="block text-xs font-medium text-[#65716D]">
                To date
              </label>
              <Input
                id="filter-end-date"
                type="date"
                value={endDate}
                onChange={(e) => updateParam("endDate", e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#14251F]">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => updateParam("availableOnly", e.target.checked)}
                  className="h-4 w-4 rounded border-[#E1E7E3] accent-[#22634D]"
                />
                Show only events with seats available
              </label>
            </div>
          </div>
        )}

        {rangeValidationError && (
          <p role="alert" className="text-sm font-medium text-[#B91C1C]">
            {rangeValidationError}
          </p>
        )}
      </section>

      {isLoading && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <EventCardSkeleton key={idx} />
          ))}
        </div>
      )}

      {isError && !rangeValidationError && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-white p-8 text-center"
        >
          <p className="font-display text-lg font-bold text-[#14251F]">
            Could not load events
          </p>
          <p className="mt-1 text-sm text-[#65716D]">
            {error instanceof Error ? error.message : "Please try again."}
          </p>
          <Button onClick={() => refetch()} variant="outline" className="mt-4">
            Try again
          </Button>
        </div>
      )}

      {!isLoading && !isError && !rangeValidationError && data && data.events.length === 0 && (
        <div className="rounded-xl border border-[#E1E7E3] bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F7F2] text-[#65716D]">
            <CalendarX className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#14251F]">
            No matching upcoming events
          </h2>
          <p className="mt-1 text-sm text-[#65716D]">
            Try broadening your search keywords, category, or price range.
          </p>
          {hasActiveFilters && (
            <Button onClick={clearFilters} variant="outline" className="mt-4">
              Clear all filters
            </Button>
          )}
        </div>
      )}

      {!isLoading && !isError && !rangeValidationError && data && data.events.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.events.map((evt) => (
              <EventCard key={evt.id} event={evt} />
            ))}
          </div>

          {data.pagination.totalPages > 1 && (
            <nav
              aria-label="Event pagination"
              className="flex items-center justify-between border-t border-[#E1E7E3] pt-4"
            >
              <p className="text-sm text-[#65716D] tabular-nums">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.pagination.page <= 1}
                  onClick={() => updateParam("page", String(data.pagination.page - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.pagination.page >= data.pagination.totalPages}
                  onClick={() => updateParam("page", String(data.pagination.page + 1))}
                >
                  Next
                </Button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
