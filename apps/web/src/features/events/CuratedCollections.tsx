import { CATEGORY_LABELS, type EventCategory } from "@eventra/shared";
import { ArrowUpRight } from "lucide-react";
import { getCategoryFallbackImage, getEventImageSrcSet } from "../../lib/eventImages.js";

interface EditorialCollection {
  category: EventCategory;
  editorialTitle: string;
  caption: string;
}

const PRIMARY_COLLECTIONS: EditorialCollection[] = [
  {
    category: "CONCERT",
    editorialTitle: "Live & Loud",
    caption: "Acoustic evenings, ensembles, and open-air sound design.",
  },
  {
    category: "CONFERENCE",
    editorialTitle: "Ideas in Motion",
    caption: "Architecture summits, technical forums, and leadership dialogues.",
  },
  {
    category: "SPORTS",
    editorialTitle: "Feel the Energy",
    caption: "Floodlight stadiums and high-stakes matchday atmospheres.",
  },
  {
    category: "WORKSHOP",
    editorialTitle: "Make Something",
    caption: "Intensive masterclasses and practitioner-led studios.",
  },
  {
    category: "THEATRE",
    editorialTitle: "After Hours",
    caption: "Contemporary drama, intimate plays, and live stagecraft.",
  },
];

const INDEX_COLLECTIONS: EditorialCollection[] = [
  {
    category: "FESTIVAL",
    editorialTitle: "Cultural Festivals",
    caption: "Regional crafts, lantern markets, and seasonal feasts.",
  },
  {
    category: "OTHER",
    editorialTitle: "Salons & Exhibitions",
    caption: "Curated showcases and multidisciplinary gatherings.",
  },
];

export function CuratedCollections({
  onSelectCategory,
}: {
  onSelectCategory: (category: EventCategory) => void;
}) {
  const lead = PRIMARY_COLLECTIONS[0]!;
  const supporting = PRIMARY_COLLECTIONS.slice(1);

  return (
    <section
      aria-labelledby="curated-collections-heading"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--color-border-strong)] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-bordeaux)]">
            Curated Experience Collections
          </p>
          <h2
            id="curated-collections-heading"
            className="mt-1 font-editorial text-2xl font-semibold text-[var(--color-fg)] sm:text-3xl"
          >
            Select by atmosphere
          </h2>
        </div>
        <p className="max-w-md text-xs text-[var(--color-fg-muted)]">
          Filter live upcoming inventory directly through our supported seasonal disciplines.
        </p>
      </div>

      {/* Asymmetric multi-scale editorial mosaic */}
      <div className="mt-6 grid gap-4 md:grid-cols-12">
        {/* Large Hero Lead Collection (Concert) */}
        <button
          type="button"
          onClick={() => onSelectCategory(lead.category)}
          aria-label={`Explore ${lead.editorialTitle} — ${CATEGORY_LABELS[lead.category]}`}
          className="group relative flex min-h-[260px] min-w-0 cursor-pointer flex-col justify-end overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-dark-border)] bg-[var(--color-velvet)] p-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-bordeaux)] focus-visible:ring-offset-2 md:col-span-6 md:min-h-[360px]"
        >
          <img
            src={getCategoryFallbackImage(lead.category, "card")}
            srcSet={getEventImageSrcSet(getCategoryFallbackImage(lead.category, "hero"))}
            sizes="(max-width: 768px) 100vw, 50vw"
            alt=""
            aria-hidden="true"
            width={800}
            height={450}
            loading="lazy"
            fetchPriority="low"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#151218]/95 via-[#151218]/50 to-[#151218]/20"
          />
          <div className="relative flex items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-champagne)]">
                {CATEGORY_LABELS[lead.category]}
              </span>
              <h3 className="mt-1 font-editorial text-2xl font-semibold text-[var(--color-dark-fg)] sm:text-3xl">
                {lead.editorialTitle}
              </h3>
              <p className="mt-1.5 max-w-sm text-xs text-[var(--color-dark-muted)] sm:text-sm">
                {lead.caption}
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-champagne)]/40 bg-[var(--color-velvet)]/80 text-[var(--color-champagne)] transition-colors group-hover:bg-[var(--color-champagne)] group-hover:text-[var(--color-velvet)]">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </button>

        {/* Supporting 4-tile varied composition */}
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 md:col-span-6">
          {supporting.map((item) => (
            <button
              key={item.category}
              type="button"
              onClick={() => onSelectCategory(item.category)}
              aria-label={`Explore ${item.editorialTitle} — ${CATEGORY_LABELS[item.category]}`}
              className="group relative flex min-h-[168px] cursor-pointer flex-col justify-end overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-dark-border)] bg-[var(--color-velvet)] p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-bordeaux)] focus-visible:ring-offset-2"
            >
              <img
                src={getCategoryFallbackImage(item.category, "thumb")}
                srcSet={getEventImageSrcSet(getCategoryFallbackImage(item.category, "hero"))}
                sizes="(max-width: 640px) 100vw, 25vw"
                alt=""
                aria-hidden="true"
                width={320}
                height={180}
                loading="lazy"
                fetchPriority="low"
                decoding="async"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-75 transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#151218]/95 via-[#151218]/55 to-[#151218]/25"
              />
              <div className="relative flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-champagne)]">
                    {CATEGORY_LABELS[item.category]}
                  </span>
                  <p className="mt-0.5 font-display text-base font-bold text-[var(--color-dark-fg)]">
                    {item.editorialTitle}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-[var(--color-dark-muted)]">
                    {item.caption}
                  </p>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[var(--color-champagne)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Text-led architectural index bar for Festival & Other */}
      <div className="mt-4 grid gap-3 border-t border-[var(--color-border)] pt-4 sm:grid-cols-2">
        {INDEX_COLLECTIONS.map((item) => (
          <button
            key={item.category}
            type="button"
            onClick={() => onSelectCategory(item.category)}
            aria-label={`Explore ${item.editorialTitle} — ${CATEGORY_LABELS[item.category]}`}
            className="group flex min-h-11 cursor-pointer items-center justify-between gap-4 border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-left transition-colors hover:border-[var(--color-bordeaux)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-bordeaux)]">
                {CATEGORY_LABELS[item.category]}
              </span>
              <span className="ml-2 font-display text-sm font-bold text-[var(--color-fg)]">
                {item.editorialTitle}
              </span>
              <p className="mt-0.5 text-xs text-[var(--color-fg-muted)]">{item.caption}</p>
            </div>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-[var(--color-bordeaux)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </section>
  );
}
