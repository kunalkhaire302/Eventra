import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@eventra/shared";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import type { z } from "zod";
import { Button } from "../components/ui/Button.js";
import { FieldWrapper, Input, PasswordInput } from "../components/ui/Input.js";
import { AuthShell } from "../features/auth/AuthShell.js";
import { useAuth } from "../features/auth/AuthContext.js";
import { ApiClientError } from "../lib/api.js";

const DEMO_CUSTOMER_EMAIL = "alex@eventra.local";
const DEMO_CUSTOMER_PASSWORD = "UserPass123!";

type LoginFormValues = z.input<typeof loginSchema>;

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  if (user) {
    return <Navigate to={user.role === "ADMIN" ? "/admin" : "/events"} replace />;
  }

  const fromPath = (location.state as { from?: string } | null)?.from;

  const handleFillDemo = () => {
    setServerError(null);
    setValue("email", DEMO_CUSTOMER_EMAIL, { shouldValidate: true, shouldDirty: true });
    setValue("password", DEMO_CUSTOMER_PASSWORD, { shouldValidate: true, shouldDirty: true });
  };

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
        setServerError("Unable to sign in right now. Please check your connection and try again.");
      }
    }
  };

  return (
    <AuthShell
      title="Sign in to Eventra"
      subtitle="Enter your credentials to explore curated experiences and open your personal pass vault."
      footer={
        <p>
          New to Eventra?{" "}
          <Link
            to="/register"
            className="font-semibold text-[var(--color-bordeaux)] underline underline-offset-4 hover:text-[var(--color-bordeaux-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            Create an account
          </Link>
        </p>
      }
    >
      {serverError && (
        <div
          role="alert"
          className="mb-5 rounded-[var(--radius-md)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-danger-fg)]"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FieldWrapper id="login-email" label="Email address" error={errors.email?.message}>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="alex@example.com"
            hasError={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-err" : undefined}
            {...register("email")}
          />
        </FieldWrapper>

        <FieldWrapper id="login-password" label="Password" error={errors.password?.message}>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Enter your password"
            hasError={Boolean(errors.password)}
            aria-describedby={errors.password ? "login-password-err" : undefined}
            {...register("password")}
          />
        </FieldWrapper>

        <Button type="submit" size="lg" variant="primary" isLoading={isSubmitting} className="mt-2 w-full">
          Sign in
        </Button>
      </form>

      <section
        aria-label="Demo evaluator credentials"
        className="mt-6 border-t border-[var(--color-border)] pt-5"
      >
        <div className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-bordeaux)]">
              Demo customer
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Fill demo credentials"
              onClick={handleFillDemo}
              className="shrink-0"
            >
              Use demo
            </Button>
          </div>
          <dl className="mt-3 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
                Email
              </dt>
              <dd className="mt-0.5 select-all font-mono font-medium text-[var(--color-fg)]">
                {DEMO_CUSTOMER_EMAIL}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
                Password
              </dt>
              <dd className="mt-0.5 select-all font-mono font-medium text-[var(--color-fg)]">
                {DEMO_CUSTOMER_PASSWORD}
              </dd>
            </div>
          </dl>
          <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--color-fg-muted)]">
            Explore discovery, live seat reservations, and passes. Administrator demo credentials remain isolated to Staging.
          </p>
        </div>
      </section>
    </AuthShell>
  );
}
