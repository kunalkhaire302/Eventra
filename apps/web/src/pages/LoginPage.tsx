import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@eventra/shared";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import type { z } from "zod";
import { EventraLogo } from "../components/layout/AppHeader.js";
import { Button } from "../components/ui/Button.js";
import { Input } from "../components/ui/Input.js";
import { useAuth } from "../features/auth/AuthContext.js";
import { ApiClientError } from "../lib/api.js";

type LoginFormValues = z.input<typeof loginSchema>;

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  if (user) {
    return <Navigate to={user.role === "ADMIN" ? "/admin" : "/events"} replace />;
  }

  const fromPath = (location.state as { from?: string } | null)?.from;

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const authenticated = await login(values);
      if (fromPath) {
        navigate(fromPath, { replace: true });
      } else {
        navigate(authenticated.role === "ADMIN" ? "/admin" : "/events", { replace: true });
      }
    } catch (error) {
      if (error instanceof ApiClientError) {
        setServerError(error.message);
      } else {
        setServerError("Unable to sign in right now. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F2] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <EventraLogo />
          <p className="mt-2 text-sm text-[#65716D]">
            Discover experiences. Book with confidence.
          </p>
        </div>

        <section className="rounded-xl border border-[#E1E7E3] bg-white p-6 shadow-sm sm:p-8">
          <h1 className="font-display text-2xl font-bold text-[#14251F]">Sign in to Eventra</h1>
          <p className="mt-1 text-sm text-[#65716D]">
            Access upcoming events, ticket reservations, and booking management.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEE2E2]/60 px-3.5 py-2.5 text-sm text-[#991B1B]"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#14251F]">
                Email address
              </label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="alex@example.com"
                hasError={Boolean(errors.email)}
                aria-describedby={errors.email ? "login-email-err" : undefined}
                className="mt-1.5"
                {...register("email")}
              />
              {errors.email && (
                <p id="login-email-err" className="mt-1 text-xs text-[#B91C1C]">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-[#14251F]">
                Password
              </label>
              <div className="relative mt-1.5">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  hasError={Boolean(errors.password)}
                  aria-describedby={errors.password ? "login-password-err" : undefined}
                  className="pr-10"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#65716D] hover:text-[#14251F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22634D]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p id="login-password-err" className="mt-1 text-xs text-[#B91C1C]">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#65716D]">
            New to Eventra?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#22634D] underline-offset-2 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
