import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button.js";

export function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F7F2] px-4">
      <div className="max-w-md rounded-xl border border-[#E1E7E3] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-[#B91C1C]">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-[#14251F]">Access restricted</h1>
        <p className="mt-2 text-sm text-[#65716D]">
          Your account does not have administrator permissions to view this area.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/events">
            <Button>Back to events</Button>
          </Link>
          <Link to="/bookings">
            <Button variant="outline">My bookings</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
