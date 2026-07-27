import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "./client";

// admin-only user management
export const useUsers = (enabled = true) =>
  useQuery({
    queryKey: ["users"],
    queryFn: async () => (await api.get("/users")).data.data,
    enabled,
  });

export const useCreateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.post("/users", payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
};

export const useDeleteUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/users/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
};

export const useDeactivateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) =>
      (await api.patch(`/users/${id}/deactivate`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
};

export const useReactivateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) =>
      (await api.patch(`/users/${id}/reactivate`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
};

// self-service: current logged-in user updates their own name/email
export const useUpdateMe = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.patch("/users/me", payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["auth", "me"] }),
  });
};
