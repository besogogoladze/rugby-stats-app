import { useMutation, useQuery } from "@tanstack/react-query";
import api from "./client";

// Step 1 of login: email + password -> sends a one-time verification code by email
export const useLogin = () =>
  useMutation({
    mutationFn: async ({ email, password }) =>
      (await api.post("/auth/login", { email, password })).data,
  });

// Step 2 of login: email + emailed code -> returns the JWT
export const useVerifyCode = () =>
  useMutation({
    mutationFn: async ({ email, providedCode }) =>
      (await api.post("/auth/verify-code", { email, providedCode })).data,
  });

export const useForgotPassword = () =>
  useMutation({
    mutationFn: async ({ email }) =>
      (await api.post("/auth/forgot-password", { email })).data,
  });

export const useVerifyForgotPassword = () =>
  useMutation({
    mutationFn: async ({ email, providedCode, newPassword }) =>
      (
        await api.post("/auth/verify-forgot-password", {
          email,
          providedCode,
          newPassword,
        })
      ).data,
  });

export const useLogout = () =>
  useMutation({
    mutationFn: async () => (await api.post("/auth/logout")).data,
  });

// Sends a code to the logged-in user's own email to confirm a password change
export const useRequestChangePassword = () =>
  useMutation({
    mutationFn: async () => (await api.patch("/auth/change-password")).data,
  });

export const useVerifyChangePassword = () =>
  useMutation({
    mutationFn: async ({ providedCode, newPassword }) =>
      (
        await api.post("/auth/verify-change-password", {
          providedCode,
          newPassword,
        })
      ).data,
  });

export const useMe = (enabled) =>
  useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => (await api.get("/auth/me")).data,
    enabled,
    retry: false,
  });
