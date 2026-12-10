import { ShieldAlert } from "lucide-react";
import { LinkButton } from "../components/ui/Button.js";

export function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] px-4">
      <div className="max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-[var(--shadow-sm)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-danger-bg)] text-[var(--color-danger)]">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-[var(--color-fg)]">
          Access restricted
        </h1>
        <p className="mt-2 text-sm text-[var(--color-fg-muted)]">
          Your account does not have administrator permissions to view this area.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <LinkButton to="/events" variant="midnight">
            Back to events
          </LinkButton>
          <LinkButton to="/bookings" variant="outline">
            My bookings
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
