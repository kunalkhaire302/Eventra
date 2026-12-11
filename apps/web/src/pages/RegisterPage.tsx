import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@eventra/shared";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import type { z } from "zod";
import { Button } from "../components/ui/Button.js";
import { FieldWrapper, Input, PasswordInput } from "../components/ui/Input.js";
import { AuthShell } from "../features/auth/AuthShell.js";
import { useAuth } from "../features/auth/AuthContext.js";
import { ApiClientError } from "../lib/api.js";

type RegisterFormValues = z.input<typeof registerSchema>;

export function RegisterPage() {
  const { user, register: registerAccount } = useAuth();
  const navigate = useNavigate();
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
    <AuthShell
      title="Create your account"
      subtitle="Join Eventra to discover upcoming experiences and reserve tickets with live inventory certainty."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[var(--color-bordeaux)] underline underline-offset-4 hover:text-[var(--color-bordeaux-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            Sign in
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
        <FieldWrapper id="reg-name" label="Full name" error={errors.name?.message}>
          <Input
            id="reg-name"
            type="text"
            autoComplete="name"
            placeholder="Alex Mercer"
            hasError={Boolean(errors.name)}
            aria-describedby={errors.name ? "reg-name-err" : undefined}
            {...register("name")}
          />
        </FieldWrapper>

        <FieldWrapper id="reg-email" label="Email address" error={errors.email?.message}>
          <Input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="alex@example.com"
            hasError={Boolean(errors.email)}
            aria-describedby={errors.email ? "reg-email-err" : undefined}
            {...register("email")}
          />
        </FieldWrapper>

        <FieldWrapper
          id="reg-password"
          label="Password"
          hint="Use at least 8 characters including a letter and a number."
          error={errors.password?.message}
        >
          <PasswordInput
            id="reg-password"
            autoComplete="new-password"
            placeholder="At least 8 characters with letters & numbers"
            hasError={Boolean(errors.password)}
            aria-describedby={errors.password ? "reg-password-err" : "reg-password-hint"}
            {...register("password")}
          />
        </FieldWrapper>

        <Button type="submit" size="lg" variant="primary" isLoading={isSubmitting} className="mt-2 w-full">
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
