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
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <PageHeader
        editorialTitle
        eyebrow="The Personal Space · Identity"
        title="Account profile"
        description="Verified member metadata and active role entitlements for your Eventra session."
      />

      {/* Minimal Velvet Noir Identity Banner */}
      <section className="overflow-hidden border border-[var(--color-border-strong)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-dark-border)] bg-[var(--color-velvet)] p-6 text-[var(--color-dark-fg)]">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-champagne)]/40 bg-[var(--color-plum)] font-editorial text-2xl font-semibold text-[var(--color-champagne)]">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[var(--color-dark-fg)]">
                {user.name}
              </h2>
              <p className="text-sm text-[var(--color-dark-muted)]">{user.email}</p>
            </div>
          </div>
          <Badge tone={isAdmin ? "champagne" : "plum"}>
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            {user.role}
          </Badge>
        </div>

        <div className="divide-y divide-[var(--color-border)] px-6">
          <dl className="grid gap-6 py-6 sm:grid-cols-2">
            <div>
              <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
                <Mail className="h-3.5 w-3.5 text-[var(--color-bordeaux)]" aria-hidden="true" />
                Normalized Email
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[var(--color-fg)]">{user.email}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
                <UserCheck className="h-3.5 w-3.5 text-[var(--color-bordeaux)]" aria-hidden="true" />
                Member Since
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[var(--color-fg)]">
                {formatEventDateTime(user.createdAt)}
              </dd>
            </div>
          </dl>

          <div className="py-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
              Verified Session Capabilities
            </h3>
            <ul className="mt-3 grid gap-2.5 text-sm text-[var(--color-fg)] sm:grid-cols-2">
              <li className="flex items-center gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span>Browse &amp; search upcoming experiences</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span>Reserve &amp; cancel owned passes</span>
              </li>
              {isAdmin && (
                <>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[var(--color-bordeaux)]"
                      aria-hidden="true"
                    />
                    <span>Create, edit &amp; soft-delete events</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[var(--color-bordeaux)]"
                      aria-hidden="true"
                    />
                    <span>Add capacity &amp; monitor inventory</span>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 py-5">
            <LinkButton to="/events" variant="outline" size="sm">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              Discover experiences
            </LinkButton>
            <LinkButton to="/bookings" variant="outline" size="sm">
              <Ticket className="h-4 w-4" aria-hidden="true" />
              My Passes
            </LinkButton>
            {isAdmin && (
              <LinkButton to="/admin" variant="primary" size="sm">
                <Shield className="h-4 w-4" aria-hidden="true" />
                Open Eventra Studio
              </LinkButton>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
