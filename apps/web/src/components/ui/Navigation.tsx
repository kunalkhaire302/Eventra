import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "./Button.js";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({
  items,
  tone = "light",
}: {
  items: BreadcrumbItem[];
  tone?: "light" | "dark";
}) {
  const isDark = tone === "dark";
  return (
    <nav
      aria-label="Breadcrumb"
      className={`text-xs font-medium ${isDark ? "text-[var(--color-dark-muted)]" : "text-[var(--color-fg-muted)]"}`}
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight
                  className={`h-3.5 w-3.5 ${isDark ? "text-[var(--color-dark-muted)]" : "text-[var(--color-fg-muted)]"}`}
                  aria-hidden="true"
                />
              )}
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className={`rounded px-1 py-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                    isDark
                      ? "hover:text-[var(--color-champagne)] focus-visible:ring-[var(--color-champagne)]"
                      : "hover:text-[var(--color-primary)] focus-visible:ring-[var(--color-primary)]"
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isDark ? "text-[var(--color-dark-fg)]" : "text-[var(--color-fg)]"}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  breadcrumbs,
  editorialTitle = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  editorialTitle?: boolean;
}) {
  return (
    <header className="space-y-3 border-b border-[var(--color-border)] pb-5">
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-bordeaux)]">
              {eyebrow}
            </p>
          )}
          <h1
            className={`${
              editorialTitle
                ? "font-editorial text-3xl font-semibold tracking-tight sm:text-4xl"
                : "font-display text-2xl font-extrabold sm:text-3xl"
            } text-[var(--color-fg)]`}
          >
            {title}
          </h1>
          {description && (
            <p className="max-w-2xl text-sm text-[var(--color-fg-muted)]">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </header>
  );
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
  label = "Pagination",
}: {
  page: number;
  totalPages: number;
  totalItems?: number;
  onPageChange: (nextPage: number) => void;
  label?: string;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label={label}
      className="flex flex-col items-center justify-between gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row"
    >
      <p className="text-sm text-[var(--color-fg-muted)] tabular-nums">
        Page <strong className="font-semibold text-[var(--color-fg)]">{page}</strong> of{" "}
        <strong className="font-semibold text-[var(--color-fg)]">{totalPages}</strong>
        {typeof totalItems === "number" ? ` (${totalItems} results)` : ""}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

export function Tabs<T extends string>({
  items,
  active,
  onChange,
  label,
}: {
  items: Array<{ id: T; label: string; count?: number }>;
  active: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex max-w-full flex-wrap gap-1 border-b border-[var(--color-border)]"
    >
      {items.map((item) => {
        const selected = active === item.id;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-label={
              typeof item.count === "number" ? `${item.label} (${item.count})` : item.label
            }
            onClick={() => onChange(item.id)}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] ${
              selected
                ? "border-[var(--color-bordeaux)] font-semibold text-[var(--color-bordeaux)]"
                : "border-transparent text-[var(--color-fg-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-fg)]"
            }`}
          >
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={`rounded-[var(--radius-sm)] px-1.5 py-0.5 text-xs tabular-nums ${
                  selected
                    ? "bg-[var(--color-velvet)] text-[var(--color-champagne)]"
                    : "bg-[var(--color-surface-subtle)] text-[var(--color-fg-muted)]"
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
