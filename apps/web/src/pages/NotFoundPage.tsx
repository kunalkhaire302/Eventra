import { Compass } from "lucide-react";
import { LinkButton } from "../components/ui/Button.js";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] px-4">
      <div className="max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-[var(--shadow-sm)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-sage-soft)] text-[var(--color-midnight-pine)]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-[var(--color-fg)]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[var(--color-fg-muted)]">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-6 flex justify-center">
          <LinkButton to="/events" variant="midnight">
            Explore upcoming events
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
