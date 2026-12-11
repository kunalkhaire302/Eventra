import "@fontsource/bodoni-moda/latin-600.css";
import "@fontsource/bodoni-moda/latin-500-italic.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/manrope/latin-700.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App.js";
import { queryClient } from "./lib/queryClient.js";
import { queryKeys } from "./lib/queryKeys.js";
import { authService } from "./services/authService.js";
import { eventsService } from "./services/eventsService.js";
import "./styles/index.css";

const pathname = window.location.pathname;

// Warm the active auth chunk immediately alongside bootstrap without bloating /events.
if (pathname === "/login") {
  void import("./pages/LoginPage.js");
} else if (pathname === "/register") {
  void import("./pages/RegisterPage.js");
}

// Start session validation immediately in parallel with initial React render
// so /api/auth/me does not wait for ProtectedRoute mount.
void queryClient
  .fetchQuery({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      try {
        return await authService.me();
      } catch {
        return null;
      }
    },
    staleTime: 60_000,
  })
  .then((authenticatedUser) => {
    if (authenticatedUser && pathname === "/events" && !window.location.search) {
      const initialParams = { sort: "date_asc" as const, page: 1, limit: 12 };
      void queryClient.prefetchQuery({
        queryKey: queryKeys.events.search(initialParams),
        queryFn: () => eventsService.search(initialParams),
      });
    }
  });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
