import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../components/ui/Toast.js";
import { AuthProvider } from "../features/auth/AuthContext.js";
import { LoginPage } from "../pages/LoginPage.js";
import { RegisterPage } from "../pages/RegisterPage.js";

function renderWithProviders(ui: React.ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter>{ui}</MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe("LoginPage & RegisterPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("validates login inputs and displays server error on invalid credentials", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/api/auth/me")) {
        return new Response(JSON.stringify({ success: false, error: { code: "UNAUTHORIZED", message: "No" } }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({
          success: false,
          error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." },
        }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    });

    renderWithProviders(<LoginPage />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Email address"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "WrongPass1");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password.");
    expect(fetchMock).toHaveBeenCalled();
  });

  it("validates password complexity on RegisterPage", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: false, error: { code: "UNAUTHORIZED", message: "No" } }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }),
    );

    renderWithProviders(<RegisterPage />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText("Full name"), "Alex Mercer");
    await user.type(screen.getByLabelText("Email address"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "onlyletters");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(
        screen.getByText("Password must include at least one letter and one number."),
      ).toBeInTheDocument();
    });
  });

  it("displays safe customer demo credentials on LoginPage and fills inputs on click", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: false, error: { code: "UNAUTHORIZED", message: "No" } }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }),
    );

    renderWithProviders(<LoginPage />);
    const user = userEvent.setup();

    expect(screen.getByText("alex@eventra.local")).toBeInTheDocument();
    expect(screen.getByText("UserPass123!")).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("AdminPass123!");

    await user.click(screen.getByRole("button", { name: /Fill demo credentials/i }));

    expect(screen.getByLabelText("Email address")).toHaveValue("alex@eventra.local");
    expect(screen.getByLabelText("Password")).toHaveValue("UserPass123!");
  });
});
