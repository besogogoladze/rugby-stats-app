import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "./client";

export const usePlayers = (teamId) =>
  useQuery({
    queryKey: ["players", { teamId: teamId || "all" }],
    queryFn: async () =>
      (await api.get("/players", { params: teamId ? { team: teamId } : {} }))
        .data,
  });

export const usePlayer = (id) =>
  useQuery({
    queryKey: ["players", id],
    queryFn: async () => (await api.get(`/players/${id}`)).data,
    enabled: !!id,
  });

export const usePlayerStats = (id, teamId) =>
  useQuery({
    queryKey: ["players", id, "stats", { teamId: teamId || "all" }],
    queryFn: async () =>
      (
        await api.get(`/players/${id}/stats`, {
          params: teamId ? { team: teamId } : {},
        })
      ).data,
    enabled: !!id,
  });

export const useCreatePlayer = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.post("/players", payload)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["players"] });
      qc.invalidateQueries({ queryKey: ["teams"] });
    },
  });
};

export const useUpdatePlayer = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }) =>
      (await api.put(`/players/${id}`, payload)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["players"] });
      qc.invalidateQueries({ queryKey: ["teams"] });
    },
  });
};

export const useDeletePlayer = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/players/${id}`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["players"] });
      qc.invalidateQueries({ queryKey: ["teams"] });
    },
  });
};

export const useUploadPlayerPhoto = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, file }) => {
      const formData = new FormData();
      formData.append("photo", file);
      return (
        await api.post(`/players/${id}/photo`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
      ).data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["players"] });
    },
  });
};