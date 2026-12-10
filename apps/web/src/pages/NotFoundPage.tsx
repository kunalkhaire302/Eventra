import { Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button.js";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F7F2] px-4">
      <div className="max-w-md rounded-xl border border-[#E1E7E3] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E9F2EE] text-[#22634D]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-[#14251F]">Page not found</h1>
        <p className="mt-2 text-sm text-[#65716D]">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-6">
          <Link to="/events">
            <Button>Explore upcoming events</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
