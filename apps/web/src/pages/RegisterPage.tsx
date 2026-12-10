import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@eventra/shared";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import type { z } from "zod";
import { EventraLogo } from "../components/layout/AppHeader.js";
import { Button } from "../components/ui/Button.js";
import { Input } from "../components/ui/Input.js";
import { useAuth } from "../features/auth/AuthContext.js";
import { ApiClientError } from "../lib/api.js";

type RegisterFormValues = z.input<typeof registerSchema>;

export function RegisterPage() {
  const { user, register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  if (user) {
    return <Navigate to="/events" replace />;
  }

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await registerAccount(values);
      navigate("/events", { replace: true });
    } catch (error) {
      if (error instanceof ApiClientError) {
        setServerError(error.message);
      } else {
        setServerError("Unable to create account right now. Please try again.");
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
          <h1 className="font-display text-2xl font-bold text-[#14251F]">Create your account</h1>
          <p className="mt-1 text-sm text-[#65716D]">
            Join Eventra to explore upcoming events and reserve tickets instantly.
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
              <label htmlFor="reg-name" className="block text-sm font-medium text-[#14251F]">
                Full name
              </label>
              <Input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="Alex Mercer"
                hasError={Boolean(errors.name)}
                aria-describedby={errors.name ? "reg-name-err" : undefined}
                className="mt-1.5"
                {...register("name")}
              />
              {errors.name && (
                <p id="reg-name-err" className="mt-1 text-xs text-[#B91C1C]">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-[#14251F]">
                Email address
              </label>
              <Input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="alex@example.com"
                hasError={Boolean(errors.email)}
                aria-describedby={errors.email ? "reg-email-err" : undefined}
                className="mt-1.5"
                {...register("email")}
              />
              {errors.email && (
                <p id="reg-email-err" className="mt-1 text-xs text-[#B91C1C]">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-[#14251F]">
                Password
              </label>
              <div className="relative mt-1.5">
                <Input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 8 characters with letters & numbers"
                  hasError={Boolean(errors.password)}
                  aria-describedby="reg-password-hint"
                  className="pr-10"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#65716D] hover:text-[#14251F]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p id="reg-password-hint" className="mt-1 text-xs text-[#65716D]">
                Use at least 8 characters including a letter and a number.
              </p>
              {errors.password && (
                <p className="mt-1 text-xs text-[#B91C1C]">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
              Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#65716D]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#22634D] underline-offset-2 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
