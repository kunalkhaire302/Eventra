import { formatEventDateTime } from "@eventra/shared";
import { Calendar, CheckCircle2, Mail, Shield, Ticket, UserCheck } from "lucide-react";
import { Badge } from "../components/ui/Badge.js";
import { LinkButton } from "../components/ui/Button.js";
import { PageHeader } from "../components/ui/Navigation.js";
import { useAuth } from "../features/auth/AuthContext.js";

export function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  const isAdmin = user.role === "ADMIN";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Identity & Access"
        title="Account profile"
        description="Verified identity metadata and granted workspace permissions for your active session."
      />

      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[var(--color-midnight-pine)] p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-accent-lime)] font-display text-xl font-extrabold text-[var(--color-midnight-pine)]">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">{user.name}</h2>
              <p className="text-sm text-white/75">{user.email}</p>
            </div>
          </div>
          <Badge tone={isAdmin ? "lime" : "primary"}>
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            {user.role}
          </Badge>
        </div>

        <div className="space-y-6 p-6">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-fg-muted)]">
                <Mail className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                Normalized Email
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[var(--color-fg)]">{user.email}</dd>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-fg-muted)]">
                <UserCheck className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                Member Since
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[var(--color-fg)]">
                {formatEventDateTime(user.createdAt)}
              </dd>
            </div>
          </dl>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/50 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
              Granted Access Capabilities
            </h3>
            <ul className="mt-3 grid gap-2 text-sm text-[var(--color-fg)] sm:grid-cols-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-success)]" aria-hidden="true" />
                <span>Browse &amp; search upcoming events</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-success)]" aria-hidden="true" />
                <span>Reserve &amp; cancel owned bookings</span>
              </li>
              {isAdmin && (
                <>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>Create, edit &amp; soft-delete events</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>Add seat capacity &amp; monitor inventory</span>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-[var(--color-border)] pt-5">
            <LinkButton to="/events" variant="outline" size="sm">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              Explore events
            </LinkButton>
            <LinkButton to="/bookings" variant="outline" size="sm">
              <Ticket className="h-4 w-4" aria-hidden="true" />
              My bookings
            </LinkButton>
            {isAdmin && (
              <LinkButton to="/admin" variant="midnight" size="sm">
                <Shield className="h-4 w-4" aria-hidden="true" />
                Open Admin Console
              </LinkButton>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
