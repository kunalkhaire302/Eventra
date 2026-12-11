import { QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { CustomerLayout } from "../components/layout/CustomerLayout.js";
import { ToastProvider } from "../components/ui/Toast.js";
import { AuthProvider } from "../features/auth/AuthContext.js";
import { queryClient } from "../lib/queryClient.js";
import { EventsPage } from "../pages/EventsPage.js";
import { ProtectedRoute } from "../routes/ProtectedRoute.js";

const LoginPage = lazy(() =>
  import("../pages/LoginPage.js").then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import("../pages/RegisterPage.js").then((m) => ({ default: m.RegisterPage })),
);
const AdminLayout = lazy(() =>
  import("../components/layout/AdminLayout.js").then((m) => ({ default: m.AdminLayout })),
);
const EventDetailsPage = lazy(() =>
  import("../pages/EventDetailsPage.js").then((m) => ({ default: m.EventDetailsPage })),
);
const BookingsPage = lazy(() =>
  import("../pages/BookingsPage.js").then((m) => ({ default: m.BookingsPage })),
);
const BookingDetailsPage = lazy(() =>
  import("../pages/BookingDetailsPage.js").then((m) => ({ default: m.BookingDetailsPage })),
);
const ProfilePage = lazy(() =>
  import("../pages/ProfilePage.js").then((m) => ({ default: m.ProfilePage })),
);
const NotFoundPage = lazy(() =>
  import("../pages/NotFoundPage.js").then((m) => ({ default: m.NotFoundPage })),
);

const AdminDashboardPage = lazy(() =>
  import("../pages/admin/AdminDashboardPage.js").then((m) => ({
    default: m.AdminDashboardPage,
  })),
);
const AdminEventsPage = lazy(() =>
  import("../pages/admin/AdminEventsPage.js").then((m) => ({ default: m.AdminEventsPage })),
);
const AdminEventNewPage = lazy(() =>
  import("../pages/admin/AdminEventNewPage.js").then((m) => ({
    default: m.AdminEventNewPage,
  })),
);
const AdminEventEditPage = lazy(() =>
  import("../pages/admin/AdminEventEditPage.js").then((m) => ({
    default: m.AdminEventEditPage,
  })),
);

function RouteFallback() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading view">
      <div className="h-9 w-64 animate-pulse rounded-[var(--radius-md)] bg-[var(--color-border)]/75" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-[var(--radius-md)] bg-[var(--color-border)]/65" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-[var(--radius-md)] bg-[var(--color-border)]/55" />
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/events" replace />} />
              <Route
                path="/login"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <LoginPage />
                  </Suspense>
                }
              />
              <Route
                path="/register"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <RegisterPage />
                  </Suspense>
                }
              />

              <Route
                element={
                  <ProtectedRoute>
                    <CustomerLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/events" element={<EventsPage />} />
                <Route
                  path="/events/:id"
                  element={
                    <Suspense fallback={<RouteFallback />}>
                      <EventDetailsPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/bookings"
                  element={
                    <Suspense fallback={<RouteFallback />}>
                      <BookingsPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/bookings/:id"
                  element={
                    <Suspense fallback={<RouteFallback />}>
                      <BookingDetailsPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <Suspense fallback={<RouteFallback />}>
                      <ProfilePage />
                    </Suspense>
                  }
                />
              </Route>

              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <Suspense fallback={<RouteFallback />}>
                      <AdminLayout />
                    </Suspense>
                  </ProtectedRoute>
                }
              >
                <Route
                  index
                  element={
                    <Suspense fallback={<RouteFallback />}>
                      <AdminDashboardPage />
                    </Suspense>
                  }
                />
                <Route
                  path="events"
                  element={
                    <Suspense fallback={<RouteFallback />}>
                      <AdminEventsPage />
                    </Suspense>
                  }
                />
                <Route
                  path="events/new"
                  element={
                    <Suspense fallback={<RouteFallback />}>
                      <AdminEventNewPage />
                    </Suspense>
                  }
                />
                <Route
                  path="events/:id/edit"
                  element={
                    <Suspense fallback={<RouteFallback />}>
                      <AdminEventEditPage />
                    </Suspense>
                  }
                />
              </Route>

              <Route
                path="*"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <NotFoundPage />
                  </Suspense>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
