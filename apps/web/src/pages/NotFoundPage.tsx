import { Compass } from "lucide-react";
import { LinkButton } from "../components/ui/Button.js";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] px-4">
      <div className="max-w-md border-y border-[var(--color-border-strong)] bg-[var(--color-surface)] p-8 text-center shadow-[var(--shadow-sm)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-velvet)] text-[var(--color-champagne)]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-editorial text-3xl font-semibold text-[var(--color-fg)]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[var(--color-fg-muted)]">
          The destination you requested does not exist or is no longer active.
        </p>
        <div className="mt-6 flex justify-center">
          <LinkButton to="/events" variant="primary">
            Explore experiences
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
