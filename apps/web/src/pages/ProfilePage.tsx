import { formatEventDateTime } from "@eventra/shared";
import { Mail, Shield, UserCheck } from "lucide-react";
import { Badge } from "../components/ui/Badge.js";
import { useAuth } from "../features/auth/AuthContext.js";

export function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14251F]">Account profile</h1>
        <p className="mt-1 text-sm text-[#65716D]">
          Verified identity and access details for your Eventra account.
        </p>
      </div>

      <section className="rounded-xl border border-[#E1E7E3] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E1E7E3] pb-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#22634D] font-display text-lg font-bold text-white">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#14251F]">{user.name}</h2>
              <p className="text-sm text-[#65716D]">{user.email}</p>
            </div>
          </div>
          <Badge tone={user.role === "ADMIN" ? "primary" : "neutral"}>
            <Shield className="h-3 w-3" aria-hidden="true" />
            {user.role}
          </Badge>
        </div>

        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-[#F7F7F2] p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-[#65716D]">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Normalized Email
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#14251F]">{user.email}</dd>
          </div>
          <div className="rounded-lg bg-[#F7F7F2] p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-[#65716D]">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Member Since
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#14251F]">
              {formatEventDateTime(user.createdAt)}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
