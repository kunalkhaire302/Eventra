import type { PublicUser } from "@eventra/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, type ReactNode } from "react";
import { queryKeys } from "../../lib/queryKeys.js";
import { authService } from "../../services/authService.js";

interface AuthContextValue {
  user: PublicUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (input: { email: string; password: string }) => Promise<PublicUser>;
  register: (input: { name: string; email: string; password: string }) => Promise<PublicUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const { data: user = null, isLoading } = useQuery<PublicUser | null>({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      try {
        return await authService.me();
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 60_000,
  });

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (authenticatedUser) => {
      queryClient.setQueryData(queryKeys.auth.me, authenticatedUser);
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });

  const registerMutation = useMutation({
    mutationFn: authService.register,
    onSuccess: (authenticatedUser) => {
      queryClient.setQueryData(queryKeys.auth.me, authenticatedUser);
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.auth.me, null);
      queryClient.removeQueries({ queryKey: queryKeys.events.all });
      queryClient.removeQueries({ queryKey: queryKeys.bookings.all });
      queryClient.removeQueries({ queryKey: queryKeys.admin.all });
    },
  });

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: user !== null,
        login: loginMutation.mutateAsync,
        register: registerMutation.mutateAsync,
        logout: logoutMutation.mutateAsync,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
